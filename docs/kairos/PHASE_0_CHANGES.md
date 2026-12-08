# Kairos Changes — Phase 0 (Auth, API & Sessions)

> ## ⚠️ Audit — 2026-12-08
> Codebase re-checked against the Phase 0 spec in [plan §13](../KAIROS_ALIGNMENT_PLAN.md).
> **Phase 0 is NOT complete.** The auth workstream below is done and still passing
> (5/5 login tests), but it is only *one* of six Phase 0 Build items — the plan's
> Phase 0 is "enum/terminology sweep; roles → `admin`/`member` + grants; UUIDs;
> name split; feature flags; real auth **started**".
>
> | Phase 0 Build item | Status (verified 2026-12-08) |
> |---|---|
> | real auth started | ✅ done (this document) |
> | enum/terminology sweep | ❌ not started — `SERVICE_DAYS=['Wednesday','Sunday']`, `present` boolean, `sublead` naming all still live |
> | roles → `admin`/`member` + grants | ❌ not started — still 8 roles in `src/data/roles.js`, no grants/capability module |
> | UUIDs | ❌ not started — Mongo ObjectId; identity still keys on `user.name` |
> | name split | ❌ not started — `Member.name` is a single field |
> | feature flags (dormant systems) | ❌ not started — no flag module anywhere |
>
> Other Phase 0 columns: Style (Kairos tokens, sidebar shell) ❌; Sheets inventory ❌;
> field-gap register ❌; `exports/` gitignored ❌; terminology cheat sheet ⚠️ partial
> (`kairos-enums.md` covers enums only).
>
> **Two blockers carried for a month:**
> 1. 🔴 **Secrets still not rotated.** Verified by hash against commit `be16385`:
>    `COGNITO_CLIENT_SECRET`, `SESSION_SECRET`, `TWILIO_AUTH_TOKEN` and the
>    `MONGODB_URI` password are all **unchanged** from the values exposed in git
>    history. Until rotated, untracking the file bought nothing.
> 2. 🟠 **This work is still uncommitted** — a month of changes living only in the
>    working tree, with `Server/config.env` staged for deletion.
>
> Next steps and Phase 1 readiness: [PHASE_1_PLAN.md](PHASE_1_PLAN.md).

**Date:** 2026-11-09 · **Branch:** `main` · **Status:** auth hardening done, tested, uncommitted
**Scope:** the auth fixes that open [§13 Phase 0](../KAIROS_ALIGNMENT_PLAN.md) of the alignment plan — the security and correctness findings from the 2026-11-03 ultrareview (plan §16.2). This is the first implementation step; roles → `admin`/`member` + grants (the larger Phase 0 item) comes next.

> This document is the audit trail for the change. It lists every file touched, every
> variable/flag added, where to find each change, how to verify it, and what **you** still
> need to do by hand (rotate secrets, register a Cognito URL, flip the go-live switch).

---

## 1. What changed, by finding

| Finding (plan §16.2) | Severity | Status | Where |
|---|---|---|---|
| **S1** dev-login open in production | P0 | ✅ Gated in code; off in prod | `Server/auth/authLogic.js` `isDevLoginAllowed`, `Server/Routes/auth.js` dev-login route |
| **S2** live secrets committed | P0 | ⚠️ Untracked + template added — **you must rotate** | `Server/config.env` (untracked), `Server/config.env.example` |
| **S3** unmatched Cognito users granted `nb_member` | P0 | ✅ Refused now | `authLogic.js` `mapCognitoGroupsToRole`, `auth.js` callback, `src/App.jsx` |
| **B1** failed delete looks successful | P0 | ✅ Fixed | `src/data/MembersContext.jsx`, `MemberDetailPage.jsx` |
| **B2** logout URL may hit Cognito error page | P0 (config) | ⚠️ Code ready — **you must register the URL** | `auth.js` logout route |
| **B3** display name can become a UUID | P0 | ✅ Fixed | `authLogic.js` `resolveUserName`, `auth.js` callback |
| **B5** cookie mode depended on unset `NODE_ENV` | P0 | ✅ Explicit flag | `authLogic.js` `resolveCrossSite`, `config.env` `COOKIE_CROSS_SITE` |
| **S4** deletions logged as "System" | Foundations | ✅ Fixed | `src/data/api.js`, `MembersContext.jsx`, `MemberDetailPage.jsx`, server already read the params |
| Session expiry not enforced on `/me` | hardening | ✅ Added | `authLogic.js` `isSessionActive`, `auth.js` `/me` |
| Auth event logging | hardening | ✅ Added | `Server/auth/authLog.js` |

---

## 2. Files changed / added

### New files
- **`Server/auth/authLogic.js`** — all auth decisions as pure, testable functions. **Change auth behaviour here**, not in the route.
- **`Server/auth/authLog.js`** — `logAuth(event, details)`: one JSON line per auth event, secret-free.
- **`Server/tests/auth.test.js`** — 5 login tests (run with `npm test` in `Server/`).
- **`Server/config.env.example`** — committed template, no secrets.
- **`docs/kairos/PHASE_0_CHANGES.md`** — this document.

### Edited files
- **`Server/Routes/auth.js`** — rewired to use `authLogic.js`; refuses no-role users; gates dev-login; cross-site cookies; `/me` expiry check; structured logging.
- **`Server/config.env`** — added `COOKIE_CROSS_SITE`, `ALLOW_DEV_LOGIN`, commented `NODE_ENV`. **Now untracked from git** (`git rm --cached`; it was already in `.gitignore`).
- **`Server/package.json`** — added `"test"` script.
- **`src/App.jsx`** — no client-side role default; a session with no role stays signed out.
- **`src/data/api.js`** — `deleteMember(id, actor)` sends `_performedBy` / `_performedByRole`.
- **`src/data/MembersContext.jsx`** — `deleteMember(id, actor)` waits for the server and **rethrows** on failure.
- **`src/Components/Views/MemberDetailPage.jsx`** — passes the acting user; shows a delete error.

---

## 3. Variables & flags — what each one does

### New environment flags (in `Server/config.env`)
| Flag | Current value | Meaning | Where read |
|---|---|---|---|
| `COOKIE_CROSS_SITE` | `true` | `true` → session/PKCE cookies are `SameSite=None; Secure` (needed because Amplify and the API are on different domains). If unset, it's derived from `FRONTEND_URL` vs `AUTH_REDIRECT_URI` hosts. | `authLogic.resolveCrossSite` |
| `ALLOW_DEV_LOGIN` | `true` | `true` enables `POST /api/auth/dev-login` (the password-less Quick-Login). **Ignored in production** (see `NODE_ENV`). | `authLogic.isDevLoginAllowed` |
| `NODE_ENV` | *(unset)* | Set to `production` at go-live. That alone disables dev-login regardless of `ALLOW_DEV_LOGIN`, and triggers startup warnings for weak config. | `auth.js`, `authLogic` |

### Key constants/functions in `Server/auth/authLogic.js`
| Name | Purpose |
|---|---|
| `ROLE_PRIORITY` | Cognito group → role order; first match wins. Edit to add/reorder roles. |
| `DEPT_BY_ROLE` | Departments pinned to soul roles (NB / Follow Up). |
| `mapCognitoGroupsToRole()` | Returns `{ role: null }` for unknown users → caller refuses (S3). |
| `resolveUserName()` | Identity order **name → email → cognito:username** (B3). |
| `resolveCrossSite()` | Decides cross-site cookie mode without `NODE_ENV` (B5). |
| `cookieOptions()` | Single source for cookie attributes. |
| `isDevLoginAllowed()` | dev-login gate (S1). |
| `isSessionActive()` | Expiry check for `/me`. |

### Behaviour changes to know
- `deleteMember(id, actor)` now takes a second argument `{ _performedBy, _performedByRole }` and **throws** if the server rejects the delete.
- `GET /api/auth/me` now returns `401` for an expired session and clears the cookie.
- Unknown-group Cognito users are redirected to `/login?error=no_role` with no session.

---

## 4. Sections you can manipulate / check yourself

1. **Role → group mapping:** `Server/auth/authLogic.js` → `ROLE_PRIORITY` and `DEPT_BY_ROLE`. The Cognito group names must match these strings exactly (case-sensitive).
2. **Cookie mode:** `Server/config.env` → `COOKIE_CROSS_SITE`. Set `false` only if the frontend and API ever share a domain.
3. **dev-login / Quick-Login:** `Server/config.env` → `ALLOW_DEV_LOGIN`; the preset buttons live in `src/Components/Login/Login.jsx` (`TEST_PRESETS`). See the go-live checklist below before production.
4. **Logout target:** `Server/Routes/auth.js` logout route → `logout_uri = ${FRONTEND_URL}/login`. This exact URL must be registered in Cognito (B2).
5. **Auth logs:** search the server output for `"scope":"auth"` to see every login/logout/refusal. Logger is `Server/auth/authLog.js`.
6. **Tests:** `Server/tests/auth.test.js` — add a case here when you change any auth rule.

---

## 5. ⚠️ Manual steps only you can do

1. **Rotate the exposed secrets (S2).** These were in git history and must be considered compromised: **Cognito client secret**, **`SESSION_SECRET`**, **Twilio auth token**, and the MongoDB URI password. Rotate each at its provider, then put the new values in `Server/config.env` on the server (now untracked) or the EC2 environment. Removing the file from git does **not** scrub history.
2. **Register the logout URL (B2).** In the Cognito app client's **Allowed sign-out URLs**, add `https://main.d30xw13ve8j5fn.amplifyapp.com/login`. Without it, production logout lands on a Cognito error page.
3. **Assign Cognito groups.** Every real user must be in exactly one of the 8 groups in `ROLE_PRIORITY`, or they'll be refused at login (that is the intended S3 behaviour).
4. **Commit the change** when ready (the secrets file is staged for deletion from the repo; the working copy stays on disk).

### Go-live checklist (flip when Cognito logins are confirmed working)
- [ ] Set `NODE_ENV=production` in the server environment → disables dev-login + enables warnings.
- [ ] Remove `ALLOW_DEV_LOGIN=true` from `config.env`.
- [ ] Hide the Quick-Login presets in the production build (guard `TEST_PRESETS` in `Login.jsx`, e.g. with `import.meta.env.DEV`).
- [ ] Confirm `COOKIE_CROSS_SITE=true` on the server.
- [ ] Rotate secrets (step 1) and register the logout URL (step 2).

---

## 6. Tests run (login)

Run from `Server/`: `npm test` (uses Node's built-in runner — no extra installs).

```
✔ LOGIN 1: group mapping assigns role/department and refuses unknown users
✔ LOGIN 2: user name prefers name, then email, then username — never a bare UUID
✔ LOGIN 3: cookie mode is explicit/derived, not NODE_ENV, and None⇒Secure
✔ LOGIN 4: dev-login is allowed only when enabled AND not production
✔ LOGIN 5: expired or missing sessions are inactive
ℹ pass 5  ℹ fail 0
```

- **LOGIN 1–4** cover findings S3, B3, B5, S1 respectively; **LOGIN 5** covers the `/me` expiry hardening.
- These test the pure login logic without a database. The live Cognito round-trip (real token exchange, real cookie on Amplify↔API) still needs a manual smoke test after the two manual config steps above — it can't be exercised from here.

---

## 7. Not done in this step (deliberately) → next Phase 0 work

- **Session enforcement on data routes.** `src/data/api.js` `request()` does **not** send `credentials: 'include'`, and the data routes (`/members`, `/souls`, …) have no auth middleware, so `DELETE /members/:id` is currently reachable without a session. Fixing this means (a) adding `credentials: 'include'` to `request()`, (b) a `requireAuth` middleware, and (c) testing every page still loads. It touches the whole API surface, so it's its own task — doing it half-way would break all data loading.
- **Roles → `admin`/`member` + grants + honorific** (plan §6) — the main Phase 0 rework; the current 8-role mapping is the bridge until then.
- **`admin_dept` member-row routing (B4)** and the **sidebar "Landing Page" link (B6)** — fold into the §6 routing rework.
- **UUIDs / name split** (plan §13 Phase 0) — identity currently still keys on `user.name`; migrating to a stable id is the durable fix behind B3.
