# KP2 CRM — Kairos migration change log

**Purpose:** a complete, reversible record of **every code, variable, field and config
change** made during the Kairos migration, so any of it can be found and changed back.

**Standing rule:** no change lands without an entry here.
**Scope:** Phase 0 onward. Related: [DEMO_REQUIREMENTS.md](DEMO_REQUIREMENTS.md) · [PHASE_0_CHANGES.md](PHASE_0_CHANGES.md) · [PHASE_1_PLAN.md](PHASE_1_PLAN.md)

---

## How to read an entry

Every entry uses this format:

```
### <ID> — <short title>
**Date:** · **Phase:** · **Status:** done | in progress | reverted
**Files:** path:line
**Changed:**
| What | Old | New |
**Why:**
**To change it:** <the single place to edit>
**Tests:** <test name / command>
```

**IDs** are `P<phase>-<letter><n>`, matching the item IDs in DEMO_REQUIREMENTS.md §2.
Where a change came from a review finding, the finding id (S1, B3, …) is given — those are
defined in [plan §16.2](../KAIROS_ALIGNMENT_PLAN.md).

### Where tunable values live (quick index)

Keep this table current — it is the fastest route to "where do I change X?".

| What you'd want to tune | File | Name |
|---|---|---|
| Cognito group → app role order | `Server/auth/authLogic.js` | `ROLE_PRIORITY` |
| Departments pinned to soul roles | `Server/auth/authLogic.js` | `DEPT_BY_ROLE` |
| Login identity fallback order | `Server/auth/authLogic.js` | `resolveUserName()` |
| Cross-site cookie mode | `Server/config.env` | `COOKIE_CROSS_SITE` |
| Dev-login backdoor on/off | `Server/config.env` | `ALLOW_DEV_LOGIN` |
| Production gate (disables dev-login) | `Server/config.env` | `NODE_ENV` |
| Session lifetime | `Server/Routes/auth.js` | `SESSION_MAX_AGE` |
| Auth log fields allowed | `Server/auth/authLog.js` | `SAFE_KEYS` |
| *(Phase 1)* dept label → ministry type | `src/data/constants.js` | `MINISTRY_TYPE_BY_DEPARTMENT` — **not yet built** |
| *(Phase 1)* service types | — | **not yet built** |
| *(Phase 1)* check-in statuses | — | **not yet built** |

---

## Phase 0 — Foundations

### P0-AUTH — Auth, session and API hardening
**Date:** 2026-11-09 · **Phase:** 0 ("real auth started") · **Status:** done, tested, **uncommitted**
**Full detail:** [PHASE_0_CHANGES.md](PHASE_0_CHANGES.md) — that document is the complete
entry for this change (every file, every variable, the sections you can manipulate, and the
manual steps). Summarised here so the ledger is complete.

**Files:** `Server/auth/authLogic.js` (new) · `Server/auth/authLog.js` (new) · `Server/tests/auth.test.js` (new) · `Server/config.env.example` (new) · `Server/Routes/auth.js` · `Server/config.env` (untracked from git) · `Server/package.json` · `src/App.jsx` · `src/data/api.js` · `src/data/MembersContext.jsx` · `src/Components/Views/MemberDetailPage.jsx`

**Changed:**

| What | Old | New | Finding |
|---|---|---|---|
| `mapCognitoGroupsToRole()` fallback | `\|\| 'nb_member'` | `null` → login refused, redirect `/login?error=no_role` | S3 |
| `App.jsx` session role default | `sessionUser.role \|\| 'nb_member'` | `sessionUser.role` required, else stay signed out | S3 |
| Identity order | `name \|\| cognito:username \|\| email` | `name \|\| email \|\| cognito:username` | B3 |
| Cookie `sameSite` / `secure` | `IS_PRODUCTION ? 'None' : 'Lax'` (NODE_ENV, never set) | `resolveCrossSite(env)` → explicit `COOKIE_CROSS_SITE`, else derived from `FRONTEND_URL` vs `AUTH_REDIRECT_URI` host | B5 |
| `POST /api/auth/dev-login` | open, any role from request body | `403` unless `isDevLoginAllowed()` (`ALLOW_DEV_LOGIN=true` **and** not production) | S1 |
| `GET /api/auth/me` | returned session without expiry check | `isSessionActive()`; expired → `401` + cookie cleared + row deleted | — |
| `deleteMember(id)` | swallowed API errors, removed locally anyway | `deleteMember(id, actor)`; **rethrows**; local state only on success | B1 |
| Delete audit actor | `performedBy: 'System'` | `_performedBy` / `_performedByRole` sent from `useUser()` | S4 |
| `Server/config.env` | tracked in git with live secrets | untracked (`git rm --cached`) + `config.env.example` template added | S2 |
| Auth logging | ad-hoc `console.error` | `logAuth(event, details)`, one JSON line, secret-free | — |

**New variables / config:**

| Name | Default | Meaning |
|---|---|---|
| `COOKIE_CROSS_SITE` | `true` | `true` → `SameSite=None; Secure` (frontend and API on different domains) |
| `ALLOW_DEV_LOGIN` | `true` | enables the test-only dev-login; **ignored when `NODE_ENV=production`** |
| `NODE_ENV` | *(commented out)* | set to `production` at go-live; disables dev-login + enables config warnings |

**To change it:** all auth decisions live in `Server/auth/authLogic.js` (pure functions);
flags live in `Server/config.env`. Don't edit the route handler for behaviour changes.

**Tests:** `cd Server && npm test` → 5 login tests (LOGIN 1–5), all passing as of 2026-12-08.

**Known outstanding (by decision, not oversight):**
- Secrets not rotated — deferred 2026-12-08; current values already invalid, rotate at go-live.
- Cognito sign-out URL `${FRONTEND_URL}/login` not yet registered in the app client (finding B2).
- Data routes still unauthenticated: `src/data/api.js` `request()` sends no
  `credentials: 'include'` and there is no `requireAuth` middleware, so e.g.
  `DELETE /members/:id` is reachable without a session. Deferred — fixing it touches the
  whole API surface at once.

---

### P0-A — Enum/terminology sweep
**Status:** not started. Target: week of 8–14 Dec.

### P0-B — Roles → `admin`/`member` + grants
**Status:** not started. Target: week of 8–14 Dec. Replaces the 8-role model in
`src/data/roles.js` and the bridge mapping in `Server/auth/authLogic.js` (`ROLE_PRIORITY`).

### P0-C — Feature flags for dormant systems
**Status:** not started. Target: week of 8–14 Dec.

### P0-D — Kairos tokens in Tailwind + sidebar shell/nav names
**Status:** not started. Target: week of 8–14 Dec. Current tokens: `src/index.css`
`--color-brand` (blue-600) and friends.

### Deferred out of Phase 0 (January)
- **UUIDs** and **name split** — identity still keys on `user.name`. Blocks duplicate merge.

---

## Phase 1 — Daily core

Not started. Items P1-A … P1-F per [DEMO_REQUIREMENTS.md](DEMO_REQUIREMENTS.md) §2.2,
detail in [PHASE_1_PLAN.md](PHASE_1_PLAN.md).

## Phase 2 — Souls funnel (demo slice only)

Not started. Items P2-A … P2-C per [DEMO_REQUIREMENTS.md](DEMO_REQUIREMENTS.md) §2.3.
