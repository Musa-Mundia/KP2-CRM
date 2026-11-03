const express = require('express')
const router = express.Router()
const crypto = require('crypto')
const jwt = require('jsonwebtoken')
const Session = require('../models/Session')

// ── Config ─────────────────────────────────────────────────────
const COGNITO_DOMAIN = process.env.COGNITO_DOMAIN
const CLIENT_ID = process.env.COGNITO_CLIENT_ID
const CLIENT_SECRET = process.env.COGNITO_CLIENT_SECRET
const REDIRECT_URI = process.env.AUTH_REDIRECT_URI || 'http://localhost:3000/api/auth/callback'
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173'
const SESSION_SECRET = process.env.SESSION_SECRET || 'default-secret'
const IS_PRODUCTION = process.env.NODE_ENV === 'production'
const SESSION_MAX_AGE = 60 * 60 * 24 * 7 // 7 days in seconds

// ── Cognito Groups → App Role mapping ─────────────────────────
// Cognito group names must match these keys exactly.
// Roles are evaluated in priority order — first match wins.
const ROLE_PRIORITY = [
    'system_admin',
    'org_head',
    'admin_dept',
    'leader',
    'nb_leader',
    'followup_leader',
    'nb_member',
    'followup_member',
]

// Fixed departments for soul-tracking roles
const DEPT_BY_ROLE = {
    nb_leader:       'New Believers',
    nb_member:       'New Believers',
    followup_leader: 'Follow Up',
    followup_member: 'Follow Up',
}

function mapCognitoGroupsToRole(groups = [], customDepartment = null) {
    const role = ROLE_PRIORITY.find(r => groups.includes(r)) || 'nb_member'
    const department = DEPT_BY_ROLE[role] ?? customDepartment ?? null
    return { role, department }
}

// ── Helpers ────────────────────────────────────────────────────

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

    // Store verifier + state in short-lived HTTP-only cookies
    setCookie(res, 'oauth2_verifier', codeVerifier, {
        httpOnly: true,
        secure: IS_PRODUCTION,
        sameSite: 'Lax',
        maxAge: 600, // 10 minutes
        path: '/',
    })
    setCookie(res, 'oauth2_state', state, {
        httpOnly: true,
        secure: IS_PRODUCTION,
        sameSite: 'Lax',
        maxAge: 600,
        path: '/',
    })

    const params = new URLSearchParams({
        response_type: 'code',
        client_id: CLIENT_ID,
        redirect_uri: REDIRECT_URI,
        scope: 'openid email profile',
        code_challenge_method: 'S256',
        code_challenge: codeChallenge,
        state,
    })

    res.redirect(`${COGNITO_DOMAIN}/oauth2/authorize?${params}`)
})

// ── GET /api/auth/callback — Handle Cognito redirect ──────────
router.get('/callback', async (req, res) => {
    try {
        const { code, state, error: authError } = req.query

        if (authError) {
            console.error('Cognito auth error:', authError)
            return res.redirect(`${FRONTEND_URL}/?error=auth_denied`)
        }

        if (!code) {
            return res.redirect(`${FRONTEND_URL}/?error=no_code`)
        }

        const cookies = parseCookies(req)
        const codeVerifier = cookies.oauth2_verifier
        const savedState = cookies.oauth2_state

        if (!codeVerifier) {
            return res.redirect(`${FRONTEND_URL}/?error=missing_verifier`)
        }

        // Validate state to prevent CSRF
        if (!savedState || savedState !== state) {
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
            return res.redirect(`${FRONTEND_URL}/?error=token_exchange_failed`)
        }

        const tokens = await tokenRes.json()
        const decoded = jwt.decode(tokens.id_token)

        if (!decoded || !decoded.sub) {
            return res.redirect(`${FRONTEND_URL}/?error=invalid_token`)
        }

        // Map Cognito groups → app role + department
        const cognitoGroups = decoded['cognito:groups'] || []
        const customDepartment = decoded['custom:department'] || null
        const { role, department } = mapCognitoGroupsToRole(cognitoGroups, customDepartment)

        // Build user object from Cognito claims
        const user = {
            id: decoded.sub,
            email: decoded.email,
            name: decoded.name || decoded['cognito:username'] || decoded.email,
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

        // Clear PKCE cookies, set session cookie
        // In production the frontend and API are on different domains so the
        // cookie must be SameSite=None; Secure to survive cross-site fetches.
        clearCookie(res, 'oauth2_verifier')
        clearCookie(res, 'oauth2_state')
        setCookie(res, '__session', sessionId, {
            httpOnly: true,
            secure: IS_PRODUCTION,
            sameSite: IS_PRODUCTION ? 'None' : 'Lax',
            maxAge: SESSION_MAX_AGE,
            path: '/',
        })

        res.redirect(FRONTEND_URL)
    } catch (error) {
        console.error('Auth callback error:', error)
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

        // Build Cognito logout URL so frontend can redirect to it.
        // logout_uri must be registered in the Cognito app client's allowed sign-out URLs.
        const logoutParams = new URLSearchParams({
            client_id: CLIENT_ID,
            logout_uri: `${FRONTEND_URL}/login`,
        })
        const logoutUrl = `${COGNITO_DOMAIN}/logout?${logoutParams}`

        res.json({ success: true, logoutUrl })
    } catch (error) {
        console.error('Logout error:', error)
        res.status(500).json({ message: error.message })
    }
})

// ── POST /api/auth/dev-login — Create session for test accounts ─
router.post('/dev-login', async (req, res) => {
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

        setCookie(res, '__session', sessionId, {
            httpOnly: true,
            secure: IS_PRODUCTION,
            sameSite: IS_PRODUCTION ? 'None' : 'Lax',
            maxAge: SESSION_MAX_AGE,
            path: '/',
        })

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
        if (!session) {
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
