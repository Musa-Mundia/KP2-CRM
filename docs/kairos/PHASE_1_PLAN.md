# Kairos Phase 1 — Daily Core: change outline

**Written:** 2026-12-08 · **Plan ref:** [§13 Phase 1](../KAIROS_ALIGNMENT_PLAN.md), [§5.1 Departments](../KAIROS_ALIGNMENT_PLAN.md), [§5.2 Attendance](../KAIROS_ALIGNMENT_PLAN.md)
**Status:** outline only — **not initiated.** Read §0 first: Phase 1 has hard dependencies on unfinished Phase 0 work.

Phase 1 scope from the roadmap: *Attendance (services, `Present`/`Late`/`Virtual`, first-timer flag); Departments (labels + `ministryType`, deputy, join requests, max 2); duplicate merge; ISO birthdays; under-16 protection* · Style: *restyle Attendance, Departments, Members* · Sheets: *importers built; backfill Sign-In history; Power Automate → webhook live intake*.

---

## 0. Readiness — why Phase 1 should not start yet

Four of the five unfinished Phase 0 items are **direct inputs** to Phase 1. Building Phase 1 first means doing several pieces twice:

| Unfinished Phase 0 item | What in Phase 1 depends on it | Cost of skipping |
|---|---|---|
| **Name split** + **UUIDs** | **Duplicate merge**, under-16 protection, rosters | Identity still keys on `user.name` (the root cause of finding B3). Merging duplicate members while `name` is the join key risks silently repointing the wrong person's attendance, souls and messages. **This is the one real danger.** |
| **Roles → `admin`/`member` + grants** | Departments permissions (create/deactivate = Pastor/Admin; approve requests / roster / notes = own dept) | Permissions get written against the 8-role model, then rewritten. Department join-request approval is exactly the kind of per-department grant §6 introduces. |
| **Enum/terminology sweep** | `ministryType` (14 values), `ServiceType`, `ServiceAttendanceStatus` | Phase 1 *is* largely the enum sweep for these two modules. Doing it ad-hoc here leaves the other modules inconsistent. |
| **Kairos tokens in Tailwind** | "Restyle Attendance, Departments, Members" | Restyling against the current blue tokens (`src/index.css` `--color-brand`) means restyling twice. |
| **Feature flags** | — (not a Phase 1 input) | Can safely stay open. |

**Recommendation:** close Phase 0 in this order, then start Phase 1 at §1.

1. 🔴 **Rotate the four exposed secrets** (still not done — see [PHASE_0_CHANGES.md](PHASE_0_CHANGES.md) audit) and register the Cognito sign-out URL.
2. 🟠 **Commit the Phase 0 auth work** — it has sat uncommitted for a month.
3. **Name split + UUIDs** — the prerequisite for duplicate merge.
4. **Roles → `admin`/`member` + grants** — before any new permission code.
5. **Kairos tokens** — before any restyle.
6. Enum sweep folds into §1–§2 below.

---

## 1. Attendance rework (§5.2) — largest single piece

### Current state
- `Server/models/Attendance.js`: `{ memberId, weekOf, day: enum['Wednesday','Sunday'], present: Boolean }`, unique index `(memberId, weekOf, day)`.
- Absence is **stored** as `present: false` rows.
- `SERVICE_DAYS = ['Wednesday','Sunday']` (`src/data/constants.js:7`) — referenced in **8 files**.
- No service records, no check-in status, no first-time-visitor flag.

### Target (Kairos)
- A **Service record**, then a **check-in register** against it.
- `ServiceType`: `Sunday` · `Midweek` · `Special`
- `ServiceAttendanceStatus`: `Present` · `Late` · `Virtual` — **present-only; absence is the absence of a row.**

### Changes

**Server**
1. **New** `Server/models/Service.js` — `{ branch, serviceType (enum), date, title, preacher (ref Member), sermonTopic, expectedAttendance }`.
2. **Rework** `Server/models/Attendance.js` — add `serviceId` (ref Service), `status` (enum `Present`/`Late`/`Virtual`), `isFirstTimeVisitor` (Boolean). Remove `present` and `day`. New unique index `(memberId, serviceId)`. Decide whether to keep `weekOf` as a denormalised field (13 files reference it — keeping it is the cheaper bridge).
3. **New** `Server/Routes/services.js` — CRUD + "today's service".
4. **Rework** `Server/Routes/attendance.js` — `toggle` becomes check-in / status-change / remove-row. Removing a row = marking absent.
5. **Migration script** (`Server/scripts/`, new) — synthesise a Service per distinct `(weekOf, day)`; convert `present: true` → `status: 'Present'`; **delete `present: false` rows**. Must be dry-runnable and reversible; snapshot the collection first.
6. **Update** `Server/jobs/soulPriorityCheck.js` — reads `present`; must switch to derived absence.

**Frontend** (absence becomes *derived*, not read)
7. **Rewrite** `src/data/attendanceHelpers.js` — single source for "was X absent in week W" derived from missing rows. Everything else should consume this, not re-derive.
8. **Update** the Attendance components: `AttendancePage`, `AttendanceTable`, `AttendanceStats`, `AttendanceOverview`, `AttendanceChart`, `MemberAttendanceModal`, `AttendanceForm`, `RegisterView`, `PrintRegister`.
9. **Remove** `SERVICE_DAYS` → service-type driven (8 files).
10. **Add first-time-visitor toggle** at check-in. ⚠️ **Must land in Phase 1** — it feeds the Phase 2 Follow-ups "First-timers" queue.
11. **New "My Attendance" view** — 12-week rate, attended/total, last seen, punctuality breakdown (Present/Late/Virtual/Missed), current streak, 12-week history.

### Risk
Heatmap, streaks and absent-alerts are things leaders actually use daily, and all three change from *stored* to *derived* absence. **Run old and new side by side on real data and reconcile the numbers before switching.** Out of scope (decided): self check-in QR.

---

## 2. Departments rework (§5.1)

### Current state
- `DEPARTMENTS` is a flat string array; `DEPARTMENT_ROLES` in `constants.js` maps department → `{ lead, sublead }` member ids.
- `Server/models/DepartmentRole.js`: `{ department, lead, sublead }`. **No Department entity**, no ministry type, no join requests.
- `sublead` appears in **10 files**.

### Changes
1. **New** `Server/models/Department.js` — `{ label, ministryType (enum, 14 values), branch, startDate (default today), description, active }`. Soft-deactivate, never delete.
2. **Confirm the label → `ministryType` mapping** before coding — the plan marks it *"confirm when we build"*. 14 types: Admin, Choir, Design, Drama, Follow-Up Team, Hospitality, Host Team, New Believers, Production, Sanctuary Keepers, Social Media, Sound, Ushers, Welfare. Local labels stay as display names (decision locked, §14.1). **Needs your sign-off — see Open questions.**
3. **Add `Host Team`** as a department distinct from Follow-Up Team.
4. **Rename `sublead` → `deputy`** — model, routes, UI, seed data (10 files) + a DB field migration. Enforce `deputy !== lead`.
5. **Join requests** — new `JoinRequest` model + routes; member requests → dept leader approves/denies; `pending` badge on dept cards.
6. **Max 2 active departments per member** — server-side validation, leader warning, admin override.
7. **Roster** — contact details, join dates, follow-up notes.
8. **Permissions** — create/deactivate = Pastor/Admin only; approve requests, view roster, log notes = own department for leaders. ⚠️ Write this *after* the roles/grants rework, or it gets written twice.
9. **Update** `src/Components/Views/MyDepartmentPage.jsx` and the department-roles route/UI.

---

## 3. Duplicate merge (net new)

- Detect likely duplicates on name / phone / email; review screen; merge.
- **Repoint every reference** on merge: attendance, souls/journey steps, soul updates, messages, concerns, registers, audit log, department rosters.
- ⚠️ **Blocked on Phase 0 name split + UUIDs.** Merging on a `name` key while `name` is also the app's identity key can corrupt records. Do not build this before stable ids exist.
- Must be reversible (keep a merge record) and audit-logged with the acting user (the pattern S4 established).

---

## 4. ISO birthdays (net new)

- `Member` currently has **no date-of-birth field at all**. Add `dateOfBirth` stored as an ISO 8601 date (not a locale string).
- Surface in `MemberForm`, `MemberDetailPage`, and the importers (§6).
- Derive age at read time; never store age.

## 5. Under-16 protection

- **Depends on §4** (needs DOB).
- Gate contact details for under-16 members; restrict who can view/export them; respect the existing `children` category.
- Decide the rule explicitly (who may see a minor's phone/email) — this is a safeguarding decision, not a technical default. **Needs your sign-off.**

---

## 6. Sheets & Forms (Migration 1)

- **Importers built** — CSV → members/attendance, mapped to the frozen columns from the Phase 0 inventory (that inventory is ❌ not done; it gates this).
- **Backfill Sign-In history** into the new present-only attendance shape (depends on §1 landing first).
- **Power Automate → webhook live intake** — `Server/Routes/webhooks.js` already exists; extend it rather than adding a second intake path.

## 7. Style

- Restyle Attendance, Departments, Members — **after** Phase 0's Kairos tokens land, or it's double work.

---

## Suggested build order

1. Finish Phase 0 (§0 list) — especially secrets, commit, name split/UUIDs, grants, tokens.
2. **Departments** (§2) — self-contained, lower risk, immediate value to dept leaders.
3. **Attendance** (§1) — biggest piece; land the first-timer flag here.
4. **ISO birthdays** (§4) → **under-16** (§5).
5. **Duplicate merge** (§3) — last, once ids are stable.
6. Importers + backfill (§6), then restyle (§7).

Departments before Attendance because Attendance is the riskiest change and Departments gives leaders something usable sooner; it also exercises the new grants model on a smaller surface first.

## Open questions for you

1. **Department → `ministryType` mapping** — confirm the proposed mapping (and that `Evangelism` routes to Outreach rather than becoming a department).
2. **Under-16 rule** — who may see a minor's contact details?
3. **`weekOf`** — keep it on attendance rows as a bridge (cheaper, 13 files unaffected) or drop it for pure `serviceId` (cleaner, matches Kairos)?
4. **Phase 1 dates** — the roadmap had Phase 1 as 17 Nov – 14 Dec. It hasn't started; the whole schedule needs re-dating against the mid-2027 cutover.
