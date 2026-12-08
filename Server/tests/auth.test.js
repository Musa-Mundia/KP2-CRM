// ─────────────────────────────────────────────────────────────────────────────
// auth.test.js — login/auth logic tests. Run with:  node --test Server/tests
// No test framework or DB needed — exercises the pure functions in authLogic.js.
// ─────────────────────────────────────────────────────────────────────────────

const { test } = require('node:test')
const assert = require('node:assert/strict')

const {
    mapCognitoGroupsToRole,
    resolveUserName,
    resolveCrossSite,
    cookieOptions,
    isDevLoginAllowed,
    isSessionActive,
} = require('../auth/authLogic')

// ── LOGIN TEST 1 — Cognito group → role mapping (finding S3) ────────────────
test('LOGIN 1: group mapping assigns role/department and refuses unknown users', () => {
    // a) Highest-priority group wins and pins the department.
    assert.deepEqual(
        mapCognitoGroupsToRole(['nb_member', 'system_admin']),
        { role: 'system_admin', department: null },
    )
    // b) Soul role pins its fixed department regardless of custom:department.
    assert.deepEqual(
        mapCognitoGroupsToRole(['followup_leader'], 'Media'),
        { role: 'followup_leader', department: 'Follow Up' },
    )
    // c) Non-soul role takes the custom department claim.
    assert.deepEqual(
        mapCognitoGroupsToRole(['leader'], 'Media'),
        { role: 'leader', department: 'Media' },
    )
    // d) SECURITY: no known group → role null (caller must refuse, not grant nb_member).
    assert.deepEqual(mapCognitoGroupsToRole([]), { role: null, department: null })
    assert.deepEqual(mapCognitoGroupsToRole(['NB_Member']), { role: null, department: null }) // case typo
})

// ── LOGIN TEST 2 — identity resolution (finding B3) ─────────────────────────
test('LOGIN 2: user name prefers name, then email, then username — never a bare UUID', () => {
    assert.equal(resolveUserName({ name: 'Jane Cooper', email: 'jane@x.org' }), 'Jane Cooper')
    // No name → email (NOT the opaque cognito:username UUID).
    assert.equal(
        resolveUserName({ email: 'jane@x.org', 'cognito:username': '3f2a9c-uuid' }),
        'jane@x.org',
    )
    // Only username available → last-resort fallback.
    assert.equal(resolveUserName({ 'cognito:username': 'frontdesk' }), 'frontdesk')
    assert.equal(resolveUserName({}), null)
})

// ── LOGIN TEST 3 — session cookie cross-site mode (finding B5) ───────────────
test('LOGIN 3: cookie mode is explicit/derived, not NODE_ENV, and None⇒Secure', () => {
    // Explicit flag is authoritative.
    assert.equal(resolveCrossSite({ COOKIE_CROSS_SITE: 'true' }), true)
    assert.equal(resolveCrossSite({ COOKIE_CROSS_SITE: 'false' }), false)
    // Derived: different frontend/API hosts → cross-site, even with NODE_ENV unset.
    assert.equal(resolveCrossSite({
        FRONTEND_URL: 'https://app.amplifyapp.com',
        AUTH_REDIRECT_URI: 'https://api.kp2-crm.uk/api/auth/callback',
    }), true)
    // Same host → same-site.
    assert.equal(resolveCrossSite({
        FRONTEND_URL: 'http://localhost:5173',
        AUTH_REDIRECT_URI: 'http://localhost:5173/api/auth/callback',
    }), false)

    // Cross-site cookie must be SameSite=None + Secure; local must be Lax + insecure.
    const prod = cookieOptions({ crossSite: true, maxAge: 100 })
    assert.equal(prod.sameSite, 'None')
    assert.equal(prod.secure, true)
    assert.equal(prod.httpOnly, true)
    const local = cookieOptions({ crossSite: false, maxAge: 100 })
    assert.equal(local.sameSite, 'Lax')
    assert.equal(local.secure, false)
})

// ── LOGIN TEST 4 — dev-login backdoor gate (finding S1) ─────────────────────
test('LOGIN 4: dev-login is allowed only when enabled AND not production', () => {
    assert.equal(isDevLoginAllowed({ ALLOW_DEV_LOGIN: 'true' }), true)
    assert.equal(isDevLoginAllowed({ ALLOW_DEV_LOGIN: 'true', NODE_ENV: 'production' }), false)
    assert.equal(isDevLoginAllowed({ ALLOW_DEV_LOGIN: 'false' }), false)
    assert.equal(isDevLoginAllowed({}), false) // default: OFF
})

// ── LOGIN TEST 5 — session expiry hardening ─────────────────────────────────
test('LOGIN 5: expired or missing sessions are inactive', () => {
    const future = new Date(Date.now() + 60_000)
    const past = new Date(Date.now() - 60_000)
    assert.equal(isSessionActive({ expiresAt: future }), true)
    assert.equal(isSessionActive({ expiresAt: past }), false)
    assert.equal(isSessionActive(null), false)
})
