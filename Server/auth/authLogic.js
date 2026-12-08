// ─────────────────────────────────────────────────────────────────────────────
// authLogic.js — pure, dependency-free auth logic (no Express, no Mongo)
//
// Everything here is a pure function so it can be unit-tested with `node --test`
// and reused by Server/Routes/auth.js. Changing auth behaviour should happen
// HERE, not scattered through the route handler.
//
// Phase 0 (Kairos alignment) hardening lives in this file. See
// docs/kairos/PHASE_0_CHANGES.md for the rationale behind each function.
// ─────────────────────────────────────────────────────────────────────────────

// Cognito group name → app role. Evaluated in priority order; first match wins.
// Cognito group names must match these strings EXACTLY (case-sensitive).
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

// Soul-tracking roles are pinned to a fixed department. Any other role takes the
// department from the Cognito `custom:department` claim (or null).
const DEPT_BY_ROLE = {
    nb_leader:       'New Believers',
    nb_member:       'New Believers',
    followup_leader: 'Follow Up',
    followup_member: 'Follow Up',
}

/**
 * Map Cognito groups → { role, department }.
 *
 * SECURITY (finding S3): a user who is in NO known group returns role=null so the
 * caller can REFUSE access. The previous behaviour silently granted `nb_member`
 * (+ New Believers data) to anyone who authenticated, including not-yet-assigned
 * invitees and users whose group name had a typo/case mismatch.
 *
 * @returns {{ role: string|null, department: string|null }}
 */
function mapCognitoGroupsToRole(groups = [], customDepartment = null) {
    const list = Array.isArray(groups) ? groups : []
    const role = ROLE_PRIORITY.find(r => list.includes(r)) || null
    if (!role) return { role: null, department: null }
    const department = DEPT_BY_ROLE[role] ?? customDepartment ?? null
    return { role, department }
}

/**
 * Resolve the human-readable identity used across the app (mentor assignment,
 * My Souls filtering, DM sender checks, notifications all key on this value).
 *
 * ORDER (finding B3): name → email → cognito:username. The email MUST come before
 * cognito:username, because in an email-username Cognito pool `cognito:username`
 * is an opaque UUID. Falling back to it would turn a user's identity into a UUID
 * and detach them from every record created under their email-based name.
 *
 * @returns {string|null}
 */
function resolveUserName(decoded = {}) {
    return decoded.name || decoded.email || decoded['cognito:username'] || null
}

/**
 * Decide whether session/PKCE cookies must be cross-site.
 *
 * (finding B5): cookie mode must NOT be inferred from NODE_ENV alone — nothing in
 * the repo reliably sets NODE_ENV, so a prod process could silently fall back to
 * SameSite=Lax and drop the session on the cross-site fetch, bouncing every login.
 *
 * Resolution order:
 *   1. Explicit COOKIE_CROSS_SITE=true/false  (authoritative — set this in prod).
 *   2. Otherwise derive it: cross-site when the frontend origin differs from the
 *      API origin (FRONTEND_URL host !== AUTH_REDIRECT_URI host).
 *
 * @returns {boolean}
 */
function resolveCrossSite(env = {}) {
    const explicit = env.COOKIE_CROSS_SITE
    if (explicit != null && String(explicit).trim() !== '') {
        return String(explicit).toLowerCase() === 'true'
    }
    try {
        const feHost = new URL(env.FRONTEND_URL).host
        const apiHost = new URL(env.AUTH_REDIRECT_URI).host
        return feHost !== apiHost
    } catch {
        return false // Can't tell → assume same-site (safe local default).
    }
}

/**
 * Cookie attributes for the session cookie and the short-lived PKCE cookies.
 *
 * Cross-site REQUIRES `SameSite=None; Secure` so the browser keeps the cookie on
 * the cross-origin `fetch(..., { credentials:'include' })`. Same-site uses `Lax`
 * (and no Secure, so http://localhost works).
 */
function cookieOptions({ crossSite, maxAge }) {
    return {
        httpOnly: true,
        secure: !!crossSite,
        sameSite: crossSite ? 'None' : 'Lax',
        maxAge,
        path: '/',
    }
}

/**
 * Whether the test-only `/api/auth/dev-login` backdoor may run.
 *
 * SECURITY (finding S1): dev-login mints a session for ANY role straight from the
 * request body with no password. It must be OFF unless explicitly enabled AND not
 * in production. Requires BOTH `ALLOW_DEV_LOGIN=true` and NODE_ENV !== production.
 *
 * @returns {boolean}
 */
function isDevLoginAllowed(env = {}) {
    const enabled = String(env.ALLOW_DEV_LOGIN).toLowerCase() === 'true'
    const isProduction = env.NODE_ENV === 'production'
    return enabled && !isProduction
}

/**
 * A session is valid only if it exists and has not passed its expiry.
 * (finding: harden /me — don't rely solely on Mongo's TTL reaper, which can lag.)
 */
function isSessionActive(session, now = new Date()) {
    if (!session) return false
    if (!session.expiresAt) return true // no expiry set → treat as active
    return new Date(session.expiresAt).getTime() > now.getTime()
}

module.exports = {
    ROLE_PRIORITY,
    DEPT_BY_ROLE,
    mapCognitoGroupsToRole,
    resolveUserName,
    resolveCrossSite,
    cookieOptions,
    isDevLoginAllowed,
    isSessionActive,
}
