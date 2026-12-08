const express = require('express')
const router = express.Router()
const crypto = require('crypto')
const jwt = require('jsonwebtoken')
const Session = require('../models/Session')
const {
    mapCognitoGroupsToRole,
    resolveUserName,
    resolveCrossSite,
    cookieOptions,
    isDevLoginAllowed,
    isSessionActive,
} = require('../auth/authLogic')
const { logAuth } = require('../auth/authLog')

// ── Config ─────────────────────────────────────────────────────
const COGNITO_DOMAIN = process.env.COGNITO_DOMAIN
const CLIENT_ID = process.env.COGNITO_CLIENT_ID
const CLIENT_SECRET = process.env.COGNITO_CLIENT_SECRET
const REDIRECT_URI = process.env.AUTH_REDIRECT_URI || 'http://localhost:3000/api/auth/callback'
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173'
const SESSION_SECRET = process.env.SESSION_SECRET || 'default-secret'
const SESSION_MAX_AGE = 60 * 60 * 24 * 7 // 7 days in seconds

// Cookie cross-site mode is resolved ONCE at load from explicit config (or
// derived from the configured origins) — never inferred from NODE_ENV. See
// resolveCrossSite() and finding B5 in docs/kairos/PHASE_0_CHANGES.md.
const COOKIE_CROSS_SITE = resolveCrossSite(process.env)

// Loud startup warnings for unsafe production config (does not crash the server).
if (process.env.NODE_ENV === 'production') {
    if (SESSION_SECRET === 'default-secret') {
        console.warn('[auth] WARNING: SESSION_SECRET is unset in production — set a strong value in the environment.')
    }
    if (isDevLoginAllowed(process.env)) {
        console.warn('[auth] WARNING: dev-login is ENABLED in production (ALLOW_DEV_LOGIN=true). This is a security risk — disable it.')
    }
}

// ── Cookie helpers ─────────────────────────────────────────────

function parseCookies(req) {
    const header = req.headers.cookie || ''
    const cookies = {}
    header.split(';').forEach(pair => {
        const [name, ...rest] = pair.trim().split('=')
        if (name) cookies[name] = decodeURIComponent(rest.join('='))
    })
    return cookies
}

function setCookie(res, name, value, options = {}) {
    const parts = [`${name}=${encodeURIComponent(value)}`]
    parts.push(`Path=${options.path || '/'}`)
    if (options.httpOnly) parts.push('HttpOnly')
    if (options.secure) parts.push('Secure')
    if (options.sameSite) parts.push(`SameSite=${options.sameSite}`)
    if (options.maxAge != null) parts.push(`Max-Age=${options.maxAge}`)
    res.append('Set-Cookie', parts.join('; '))
}

function clearCookie(res, name) {
    setCookie(res, name, '', { maxAge: 0, httpOnly: true, path: '/' })
}

// PKCE S256 helpers
function generateCodeVerifier() {
    return crypto.randomBytes(32).toString('base64url')
}

function generateCodeChallenge(verifier) {
    return crypto.createHash('sha256').update(verifier).digest('base64url')
}

// ── GET /api/auth/login — Initiate Cognito OAuth2 + PKCE ──────
router.get('/login', (req, res) => {
    const codeVerifier = generateCodeVerifier()
    const codeChallenge = generateCodeChallenge(codeVerifier)
    const state = crypto.randomBytes(16).toString('hex')

    // Store verifier + state in short-lived HTTP-only cookies (same cross-site
    // rules as the session cookie, so they survive the Cognito round-trip).
    const pkceOpts = cookieOptions({ crossSite: COOKIE_CROSS_SITE, maxAge: 600 }) // 10 min
    setCookie(res, 'oauth2_verifier', codeVerifier, pkceOpts)
    setCookie(res, 'oauth2_state', state, pkceOpts)

    const params = new URLSearchParams({
        response_type: 'code',
        client_id: CLIENT_ID,
        redirect_uri: REDIRECT_URI,
        scope: 'openid email profile',
        code_challenge_method: 'S256',
        code_challenge: codeChallenge,
        state,
    })

    logAuth('login_start', {})
    res.redirect(`${COGNITO_DOMAIN}/oauth2/authorize?${params}`)
})

// ── GET /api/auth/callback — Handle Cognito redirect ──────────
router.get('/callback', async (req, res) => {
    try {
        const { code, state, error: authError } = req.query

        if (authError) {
            logAuth('callback_denied', { reason: 'cognito_error' })
            return res.redirect(`${FRONTEND_URL}/?error=auth_denied`)
        }

        if (!code) {
            logAuth('callback_denied', { reason: 'no_code' })
            return res.redirect(`${FRONTEND_URL}/?error=no_code`)
        }

        const cookies = parseCookies(req)
        const codeVerifier = cookies.oauth2_verifier
        const savedState = cookies.oauth2_state

        if (!codeVerifier) {
            logAuth('callback_denied', { reason: 'missing_verifier' })
            return res.redirect(`${FRONTEND_URL}/?error=missing_verifier`)
        }

        // Validate state to prevent CSRF
        if (!savedState || savedState !== state) {
            logAuth('callback_denied', { reason: 'invalid_state' })
            return res.redirect(`${FRONTEND_URL}/?error=invalid_state`)
        }

        // Exchange authorization code for tokens
        const tokenParams = new URLSearchParams({
            grant_type: 'authorization_code',
            client_id: CLIENT_ID,
            client_secret: CLIENT_SECRET,
            code,
            redirect_uri: REDIRECT_URI,
            code_verifier: codeVerifier,
        })

        const tokenRes = await fetch(`${COGNITO_DOMAIN}/oauth2/token`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: tokenParams.toString(),
        })

        if (!tokenRes.ok) {
            const errBody = await tokenRes.text()
            console.error('Token exchange failed:', tokenRes.status, errBody)
            logAuth('callback_denied', { reason: 'token_exchange_failed' })
            return res.redirect(`${FRONTEND_URL}/?error=token_exchange_failed`)
        }

        const tokens = await tokenRes.json()
        const decoded = jwt.decode(tokens.id_token)

        if (!decoded || !decoded.sub) {
            logAuth('callback_denied', { reason: 'invalid_token' })
            return res.redirect(`${FRONTEND_URL}/?error=invalid_token`)
        }

        // Map Cognito groups → app role + department.
        const cognitoGroups = decoded['cognito:groups'] || []
        const customDepartment = decoded['custom:department'] || null
        const { role, department } = mapCognitoGroupsToRole(cognitoGroups, customDepartment)

        // SECURITY (S3): refuse users who are in no known group instead of silently
        // granting nb_member access. No session is created.
        if (!role) {
            logAuth('callback_denied', { reason: 'no_role', user: resolveUserName(decoded) })
            return res.redirect(`${FRONTEND_URL}/login?error=no_role`)
        }

        // Build user object from Cognito claims. Identity (B3): name → email → sub-username.
        const user = {
            id: decoded.sub,
            email: decoded.email,
            name: resolveUserName(decoded),
            role,
            department,
            cognitoGroups,
        }

        // Create session in MongoDB (reuses existing Session model)
        const sessionId = crypto.randomUUID()
        const expiresAt = new Date(Date.now() + SESSION_MAX_AGE * 1000)
        await Session.create({
            sessionId,
            userName: user.name,
            data: JSON.stringify({ user }),
            expiresAt,
        })

        // Clear PKCE cookies, set session cookie (cross-site aware — see B5).
        clearCookie(res, 'oauth2_verifier')
        clearCookie(res, 'oauth2_state')
        setCookie(res, '__session', sessionId, cookieOptions({ crossSite: COOKIE_CROSS_SITE, maxAge: SESSION_MAX_AGE }))

        logAuth('login_success', { user: user.name, role: user.role, department: user.department, sessionId })
        res.redirect(FRONTEND_URL)
    } catch (error) {
        console.error('Auth callback error:', error)
        logAuth('callback_denied', { reason: 'exception' })
        res.redirect(`${FRONTEND_URL}/?error=auth_failed`)
    }
})

// ── POST /api/auth/logout — Destroy session ───────────────────
router.post('/logout', async (req, res) => {
    try {
        const cookies = parseCookies(req)
        const sessionId = cookies.__session

        if (sessionId) {
            await Session.deleteOne({ sessionId })
        }

        clearCookie(res, '__session')

        // Build Cognito logout URL so the frontend can redirect to it.
        // IMPORTANT (finding B2): `logout_uri` below MUST be registered in the
        // Cognito app client's "Allowed sign-out URLs", or Cognito returns an
        // error page. Current value: `${FRONTEND_URL}/login`.
        const logoutParams = new URLSearchParams({
            client_id: CLIENT_ID,
            logout_uri: `${FRONTEND_URL}/login`,
        })
        const logoutUrl = `${COGNITO_DOMAIN}/logout?${logoutParams}`

        logAuth('logout', { sessionId })
        res.json({ success: true, logoutUrl })
    } catch (error) {
        console.error('Logout error:', error)
        res.status(500).json({ message: error.message })
    }
})

// ── POST /api/auth/dev-login — TEST ACCOUNTS ONLY ─────────────
// SECURITY (S1): mints a session for an arbitrary role with no password. Gated by
// isDevLoginAllowed() — requires ALLOW_DEV_LOGIN=true AND NODE_ENV !== production.
router.post('/dev-login', async (req, res) => {
    if (!isDevLoginAllowed(process.env)) {
        logAuth('dev_login_refused', { reason: 'disabled' })
        return res.status(403).json({ message: 'dev-login is disabled' })
    }
    try {
        const { name, role, department } = req.body
        if (!name || !role) {
            return res.status(400).json({ message: 'name and role are required' })
        }

        const user = { name, role, department: department || null }
        const sessionId = crypto.randomUUID()
        const expiresAt = new Date(Date.now() + SESSION_MAX_AGE * 1000)

        await Session.create({
            sessionId,
            userName: name,
            data: JSON.stringify({ user }),
            expiresAt,
        })

        setCookie(res, '__session', sessionId, cookieOptions({ crossSite: COOKIE_CROSS_SITE, maxAge: SESSION_MAX_AGE }))

        logAuth('dev_login', { user: name, role, department: user.department, sessionId })
        res.json({ user })
    } catch (error) {
        console.error('Dev login error:', error)
        res.status(500).json({ message: error.message })
    }
})

// ── GET /api/auth/me — Return current user from session ───────
router.get('/me', async (req, res) => {
    try {
        const cookies = parseCookies(req)
        const sessionId = cookies.__session

        if (!sessionId) {
            return res.status(401).json({ message: 'Not authenticated' })
        }

        const session = await Session.findOne({ sessionId })

        // Harden: explicitly reject expired sessions rather than trusting only the
        // Mongo TTL reaper (which can lag by up to ~60s). Clean up as we go.
        if (!isSessionActive(session)) {
            if (session) await Session.deleteOne({ sessionId }).catch(() => {})
            clearCookie(res, '__session')
            return res.status(401).json({ message: 'Session expired' })
        }

        const { user } = JSON.parse(session.data)
        res.json({ user })
    } catch (error) {
        console.error('Session check error:', error)
        res.status(500).json({ message: error.message })
    }
})

module.exports = router
