// ─────────────────────────────────────────────────────────────────────────────
// authLog.js — structured, single-line logging for auth events.
//
// Every auth event (login start, callback success/denied, logout, dev-login,
// session check) goes through logAuth() so the server log has a consistent,
// greppable audit trail. NEVER pass tokens, secrets, cookies, or passwords here.
// Safe fields only: event name, user name/role/department, outcome, reason.
// ─────────────────────────────────────────────────────────────────────────────

const SAFE_KEYS = ['user', 'role', 'department', 'reason', 'sessionId', 'status']

function logAuth(event, details = {}) {
    const safe = {}
    for (const key of SAFE_KEYS) {
        if (details[key] !== undefined) safe[key] = details[key]
    }
    // sessionId is logged truncated so a leaked log line can't replay a session.
    if (safe.sessionId) safe.sessionId = String(safe.sessionId).slice(0, 8) + '…'

    const line = {
        ts: new Date().toISOString(),
        scope: 'auth',
        event,
        ...safe,
    }
    // One JSON object per line → easy to grep / ship to a log drain later.
    console.log(JSON.stringify(line))
}

module.exports = { logAuth }
