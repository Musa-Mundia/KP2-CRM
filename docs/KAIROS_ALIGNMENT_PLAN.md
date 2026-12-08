# KP2 CRM → Kairos Alignment Plan

**Status:** Draft v1 · 2026-11-03
**Owner:** (you)
**Reference docs:** <https://docs.kairos.kharis.org/platform/> · Kairos repo: <https://github.com/kharis-min-tech/kairos>

> This plan is a living document. It will be refined as each Kairos HTML doc page is
> added to the project. Sections marked **⟳ pending doc** are written from the summary
> pages and will be tightened once the full page is available.

---

## 1. Purpose & strategy

KP2 Birmingham will run on this CRM for roughly the next **3–4 months, into mid-2027**,
while the full **Kairos** platform is built out. The goal of this renovation is **not**
to rewrite KP2 CRM in Kairos's stack. It is to **reshape KP2 CRM so it looks, speaks,
and behaves like Kairos** — a "Kairos Lite" on the existing stack — so that:

1. **Training transfer** — leaders learn the Kairos mental model *now* (same terms,
   same screens, same flows). When Kairos goes live, switching is muscle memory, not
   retraining. Kairos is deliberately easy to use, so the lift is mostly **vocabulary
   and a few new flows**, not complex features.
2. **Migration readiness** — KP2's data is restructured to use **Kairos's own enum
   values and field names**, so a future export → Kairos (PostgreSQL/Drizzle) import is
   a near-mechanical ETL with no value translation.
3. **Operational continuity** — the church keeps running with no loss of current
   capability during the renovation.

**Governing rule for every change:** it must move KP2 *toward* Kairos, never away.
No new feature is built in a shape that cannot map onto a Kairos module.

---

## 2. Architecture: where each system stands

| | **KP2 CRM (current)** | **Kairos (target platform)** |
|---|---|---|
| Frontend | React 19 + Vite + React Router 7 + Tailwind 4 | Next.js 15 (App Router) + Tailwind + Shadcn/ui |
| Backend | Node + Express 5 | Hono REST API (TypeScript) |
| Database | MongoDB Atlas + Mongoose | PostgreSQL 15 + Drizzle ORM |
| Repo shape | single app | Turborepo monorepo (`apps/api`, `apps/web`, `packages/*`) |
| Scope | **single branch** (KP2 Birmingham) | **multi-branch / multi-region** |
| Auth | custom cookie sessions + Cognito (scaffolded) | (see repo `packages/utils` auth) |
| Roles | 8 hard-coded roles | 4 roles (Member/Leader/Pastor/Admin) + context grants |

**Implication:** We stay on React/Express/Mongo for the bridge. The alignment work is
**conceptual and data-model**, not a platform port. The stack gap is bridged *later*,
by the migration ETL (§8), not now.

---

## 3. Integrate-first: what to pull from the Kairos repo before building anything

The single highest-leverage integration is **not** code — it is **Kairos's canonical
enums and schema field names**. If KP2 stores the exact values Kairos expects, migration
becomes trivial and the UI vocabulary aligns for free.

**First task, before any feature work — mine these files from the repo:**

| Repo location | What to extract | Used for |
|---|---|---|
| `packages/types` | Shared enums: roles, ministry types, service types, soul stages, follow-up types, form types | Replace KP2's ad-hoc constants with Kairos values (§7) |
| `packages/database` (Drizzle schemas) | Table + column names for members, departments, attendance, souls, follow-ups, forms, outreach | Rename Mongoose fields to match (§8) |
| `ERD_OVERVIEW.md` | Entity relationships (how branches→departments→members→souls link) | Validate KP2's references match Kairos cardinality |
| `FUNCTIONAL_VALIDATION.md` | Expected behaviours / business rules | Confirm workflow rules (e.g. max-2-departments, 60-day first-timer window) |
| `packages/api-client` | Typed HTTP contract | Optional: shape KP2's REST responses toward Kairos's, easing a future frontend swap |

> **Done:** repo cloned to `C:\Users\Musa\kairos-platform`; exact enum values extracted to
> **[`docs/kairos/kairos-enums.md`](./kairos/kairos-enums.md)**. All values in §5–§7 below
> now use the **real** Kairos strings. Still to mine: `packages/types/src/rbac.ts` (the
> capability-grant catalogue) and per-table field names for parity.

---

## 4. Module map: KP2 today vs Kairos target

Kairos's Platform sidebar is the target feature set:

> Dashboard · Branches · Regions · Members · Membership · Attendance · Fellowships ·
> Reports · Departments · New Believers · Follow-ups · Concerns · Outreach · Forms ·
> Souls Pipeline · Souls Dashboard · Profile

| Kairos module | KP2 today | Verdict |
|---|---|---|
| Dashboard | Dashboard / StatsCards | **Adjust** — align tiles to Kairos metrics |
| Branches / Regions | — (single branch, implicit) | **Add (lightweight)** — one branch object: "KP2 Birmingham" |
| Members | Members (Serving/Congregation + categories) | **Adjust** — membership lifecycle fields |
| Membership | — (folded into Member.status) | **Adjust** — model as lifecycle state |
| Attendance | Attendance (Wed/Sun boolean) | **Rework** — service records + statuses + first-timer flag |
| Fellowships | — | **Add (minimal)** — needed for Follow-ups "No group" queue |
| Reports | AttendanceChart / Overview | **Extend** — Kairos report shapes |
| Departments | Departments + DepartmentRole | **Rework** — ministry catalogue, join requests, deputy |
| New Believers | People Flow (NB side) | **Rework** — named sessions, teacher, Kanban, Sessions mgr |
| Follow-ups | People Flow (FU side) + Personal Soul Tracker | **Rework** — 3 queues, typed entries, concern routing |
| Concerns | Concerns | **Adjust** — welfare/safeguarding tabs + routing |
| Outreach | — | **Add** — programs, worker registration, soul capture |
| Forms | Form Integrations (webhook mapping) | **Rework** — 6 native front-desk forms + Submissions |
| Souls Pipeline | soulStatus + journeyStep on members | **Rework** — dedicated 4-stage pipeline + capture |
| Souls Dashboard | — | **Add** — pipeline metrics ⟳ pending doc |
| Profile | TopBar user info | **Adjust** — member self-service profile |

---

## 5. Module-by-module changes

### 5.1 Departments — **rework**
Kairos departments are created from a **managed ministry-type catalogue** (one active
instance of each type per branch) and have a **join-request approval** flow.

**Changes:**
- **Decision (locked):** keep KP2's **local department names as the display labels** so
  they stay familiar to the branch, with a **Kairos ministry type stored underneath** each
  one for migration. Each department record carries both `label` (shown in UI, e.g.
  "Music Ministry") and `ministryType` (Kairos enum, e.g. `Choir`). Leaders see no name
  change; the data still maps cleanly to Kairos.
- Add a `ministryType` field to every department, mapped from Kairos's 14 types: *Admin,
  Choir, Design, Drama, Follow-Up Team, Hospitality, Host Team, New Believers, Production,
  Sanctuary Keepers, Social Media, Sound, Ushers, Welfare.* Proposed mapping of current
  labels → types (confirm when we build):
  - `Music Ministry` → `Choir`
  - `Live Visuals`, `Lights` → `Production`
  - `Set Up` → `Sanctuary Keepers`
  - `Sanctuary` → `Sanctuary Keepers`
  - `K-Dancers` → `Drama`; `K-Drama` → `Drama`
  - `Media` → `Social Media`; `Design` work → `Design`
  - `Service Coordination` → `Admin`; `Admin` → `Admin`
  - `Hospitality` → `Hospitality`; `Sound` → `Sound`; `Ushers` → `Ushers`
  - `New Believers` → `New Believers`; `Follow Up` → `Follow-Up Team`
  - `Evangelism` → routed through **Outreach** (§5.8)
  - **Add `Host Team`** (new) — distinct from Follow-Up Team.
  - Where several labels map to one Kairos type (e.g. Live Visuals + Lights → Production),
    each keeps its own label but shares the ministry type. Note: Kairos allows **one active
    instance of each ministry type per branch** — flag this as a migration-time merge
    decision, not a blocker now.
  - **Add `Host Team`** as a department distinct from `Follow-Up Team` (Kairos separates
    "greets guests on the day" from "contacts them afterward").
- Rename **`sublead` → `deputy`** everywhere (model, routes, UI). Enforce deputy ≠ lead.
- Add department fields: `ministryType`, `branch`, `startDate` (defaults today),
  `description`, `active` (soft-deactivate, not delete).
- **Join requests:** member requests → routes to dept leader → approve/deny. Add a
  `pending` badge on dept cards. Enforce **max 2 active departments per member** (leader
  warning; admin override).
- Department roster shows contact details, join dates, and **follow-up notes**.
- Permissions: create/deactivate = Pastor/Admin only; approve requests / view roster /
  log follow-up notes = own dept for Leaders.

### 5.2 Attendance — **rework**
Kairos models a **service record** then a **check-in register**, with richer status.

**Changes:**
- Introduce **Service records** with: `branch`, `serviceType` (Sunday / Midweek /
  Special / Prayer Meeting / Other), `date`, optional `title/theme`, `preacher` (member
  ref), `sermonTopic`, `expectedAttendance`. Replaces the fixed `SERVICE_DAYS =
  ['Wednesday','Sunday']` two-day model.
- Check-in status uses Kairos's **present-only model**: statuses are **`Present` / `Late` /
  `Virtual`** and **a row exists only for people who attended** — there is **no `Absent`
  row** (absence = no row). Replace the `present` boolean accordingly. *For the bridge we
  can keep deriving absence internally (for the heatmap/streaks KP2 already has), but the
  stored/exported shape must be present-only.* Service types: **`Sunday` / `Midweek` /
  `Special`** (the docs mention Prayer Meeting/Other but the enum does not include them).
- **First-Time Visitor flag at check-in** — *critical*: this is what feeds the Follow-ups
  "First-timers" queue (§5.4). Must exist before Follow-ups rework lands.
- **"My Attendance"** member view: 12-week rate, attended/total, last seen, punctuality
  breakdown (Present/Late/Virtual/Missed), current streak, 12-week history.
- **Self check-in via QR — OUT OF SCOPE** (decided). Attendance is recorded by leaders/
  admins at check-in only. Self check-in is a Kairos-era feature.
- Keep existing heatmap, registers, absent-streak — they map to Kairos "Attendance
  Reports" (per-member heatmap, frequency bands, first-time vs returning split).

### 5.3 New Believers — **rework**
Kairos runs a **Kanban of named discipleship sessions**, with a **teacher** distinct
from a **mentor**, and a **Sessions scheduler**.

**Changes:**
- Replace generic `JOURNEY_STEPS` (First–Fourth Class) with Kairos's **stage enum**
  (stored values in `kairos-enums.md`): `enrolled` → `session-1` → `session-2` →
  `session-3` → `session-4` → `completed` → `integrated`. Display the session titles over
  these values:
  - `session-1` — *Foundations of Faith*
  - `session-2` — *Who is a Christian*
  - `session-3` — *Working out your Salvation*
  - `session-4` — *The Importance of Fellowship*
  - `integrated` = the "Joined a Department" final stage (stored value is `integrated`).
  - Note: there is **no `mentor_assignment` stage** — mentor is an assignment, not a stage;
    the entry stage is `enrolled`.
- Add **`teacher`** (initials avatar) alongside existing **`mentor`** on each card.
- Add a **Sessions manager**: scheduled classes with date, topic, location, leading
  teacher, and **per-session attendance recording**.
- Enrolment: manual **+ Enrol Member**, *or* **automatic when a soul is marked Converted**
  in the Souls Pipeline (§5.6).
- Stall flag: Kairos uses **"no progress in 7+ days"** (KP2 currently uses a 3-week rule —
  change to 7 days, update `updateReminders`/`inactivityCheck` jobs accordingly).
- Final stage **"Joined a Department"** should link to the Departments join flow (§5.1).
- Views: search by member/teacher, sort by Date Added / Name / Last Activity, filter by
  stage tabs; summary stats: Active, No-progress-7+-days, Joined a Department.

### 5.4 Follow-ups — **rework** ⟳ (partial doc)
Kairos's Follow-ups is a **branch working list driven by three queues**, with **typed
entries** and **concern routing** — a very different model from KP2's role/dept-based
"People Flow."

**Changes:**
- Build **three queues:**
  - **First-timers** — came via a First-Time Visitor form in the last **60 days** with no
    follow-up logged; clears when *anyone* logs a follow-up in any context.
  - **No group** — active people in no fellowship **and** no department, excluding
    children; clears only when they **join a group** (needs Fellowships §5.5 + Departments).
  - **Due** — follow-ups whose next date has arrived/passed, for active people.
- Each follow-up carries an explicit **context**: Fellowship / Department / Branch
  (set by the logger; Kairos does **not** infer it). 
- **Typed entries:**
  - **Contact** — channels (≤6), duration (min), notes, optional next date, was-reached?,
    interest level (interested / not interested / undecided).
  - **Visit** — channels, duration, notes, next date, in-person/virtual, announced?,
    arrival/departure times, outcome (present / not present / rescheduled), accompanied-by.
- **Concern flags:** any follow-up can raise a **welfare** and/or **safeguarding** flag,
  which **routes to the matching Concerns inbox tab** (§5.7). (Reuses KP2's Concerns.)
- **Retire** the `Personal Soul Tracker` (localStorage) and the NB/FU auto-transfer job —
  they do not exist in Kairos and would teach habits that don't transfer. Fold their
  function into Souls Pipeline + Follow-ups.
- Permissions: Member = no access; Leader = own group only; Pastor = own branch queues +
  fellowship/dept follow-ups; Admin = any branch.

### 5.5 Fellowships — **add (real, small scale)**
KP2 Birmingham runs **~5–6 fellowships**, so this is a genuine module, not a stub.
Build: a Fellowship entity (name, leader, members), join/membership, and its **own meeting
attendance kept separate from service attendance** (per Kairos). Fellowships are the second
"group" type (alongside departments) that:
- clears a person from the Follow-ups **"No group"** queue (§5.4),
- provides a **follow-up context** (a fellowship leader logs follow-ups for their group),
- is a **filter** on the Souls Pipeline (§5.6).
At ~5–6 groups the data is small; the work is in the queue/context wiring, not scale.

### 5.6 Souls Pipeline + Souls Dashboard — **rework / add**
Kairos unifies evangelism contacts into one pipeline that **feeds New Believers**.

**Changes:**
- Replace member-embedded `soulStatus` (Receptive/Unreceptive/Established) with a
  dedicated **Souls Pipeline** using Kairos's **6 statuses**:
  `New → Following Up → Interested → Converted`, plus terminal outcomes **`Not Interested`**
  and **`Lost Contact`** (both leave the active list but stay on record).
- **+ Capture Soul** flow: name, phone (recommended), optional email/age-range/address/
  notes; auto-assign the capturer; allow reassignment; optionally link to an **Outreach
  program** (§5.8).
- Per-soul **follow-up log** (stored values from `kairos-enums.md`): date/time,
  `ContactMethod` (`Phone Call` / `Text Message` / `Email` / `WhatsApp` / `In-Person Visit`
  / `Other`), `ContactStatus` (`Successful` / `No Answer` / `Wrong Number` /
  `Call Back Later` / `Not Interested` / `Interested`), duration, notes, next date.
- **Health indicators:** Critical (no contact 7+ days) · Monitor (contact, no progress) ·
  On Track (recent productive follow-up).
- **Converted → auto-enrol** into New Believers (§5.3).
- Filters: branch / fellowship / department / worker / source program.
- **Souls Dashboard:** pipeline metrics view. ⟳ *pending doc* — build once the page HTML
  is added.

### 5.7 Concerns — **adjust**
KP2 already has Concerns (severity, confidentiality, escalation). Align to Kairos:
- Two inbox tabs: **Welfare** and **Safeguarding**, fed by follow-up concern flags (§5.4).
- Access: **Welfare inbox = Branch System Admin**; **Safeguarding inbox = Main Pastor or
  Safeguarding Lead** only.
- Warn users that safeguarding issues left only in free-text notes are **not routed** —
  they must raise the flag.

### 5.8 Outreach — **add (new)**
Entirely new; maps KP2's `Evangelism` department into a real workflow.
- **Programs** (evangelism events), **branch-scoped**: name, branch, date, location,
  optional address/city/description, coordinator (member ref); auto counts for
  **Souls Reached** and **Registered** workers.
- **Worker registration:** members register for programs in their branch; registered
  workers see upcoming assignments on their profile.
- **Soul capture → Souls Pipeline:** captured souls link to the program and increment
  Souls Reached.
- Tabs: Active / Past programs; status Active/Completed; registration Open/Closed.
- Permissions: create/update = Pastor/Admin (Leaders only for programs they coordinate);
  register = any member in-branch.

### 5.9 Forms — **rework**
KP2's current "Form Integrations" (webhook field-mapping) is a *different concept* from
Kairos **Forms**, which are **native front-desk capture forms**.

**Changes:**
- Build **6 native forms** (stored `FormType` values in parentheses; Admin/Pastor only;
  Admin-dept leaders may review):
  1. **First-Time Visitor** (`first_time_visitor`) → contact record → **Follow-ups First-timer queue**
  2. **Altar Call** (`altar_call`) → **New Believers enrolment** *(the docs call this "New Believers Class"; stored value is `altar_call`)*
  3. **Baptism** (`baptism`) → admin review queue
  4. **Testimony** (`testimony`)
  5. **Baby Naming** (`baby_naming`) → admin scheduling queue — **DORMANT** (§5.11a)
  6. **Baby Dedication** (`baby_dedication`) → admin scheduling queue — **DORMANT** (§5.11a)
  - Active for the bridge: forms 1–4 only. Forms 5–6 are built-to-map but hidden.
- **Submissions** review screen: filter by type / `FormSubmissionStatus`
  (**`new` / `reviewed` / `converted` / `dismissed`**) / date range; **Export CSV**.
- **Dormant attendees:** bulk-archive (not delete) stale visitor/altar-call contacts to
  keep the directory clean.
- **Keep** the existing webhook/Google-Forms mapping, but **rename it "Integrations"** and
  separate it from "Forms" — it's the external on-ramp, distinct from native capture.
  (This covers the user's "integrations that need to be done.") ⟳ *confirm against the
  Kairos Forms page full HTML for field-level detail.*

### 5.10 Members / Membership / Profile — **adjust**
- Keep Serving/Congregation + categories (Normal/University/Core Team/Children) but map to
  Kairos's membership lifecycle once the Membership page HTML is added. ⟳ *pending doc.*
- Add a member-facing **Profile** (self-service: own attendance, departments, follow-up
  assignments, program registrations).

### 5.11a Dormant systems — **built-to-map, hidden by a flag**
KP2 Birmingham is a **young congregation** (oldest member **29**; **one** married member),
so family- and children-oriented systems aren't needed yet. Mark these **dormant**:

| Dormant system | Why | Where it lives |
|---|---|---|
| **Marriages / couples** | only one married member | no nav; no screen |
| **Baby Naming** form | no infants in view | `FormType.baby_naming` defined but form hidden |
| **Baby Dedication** form | same | `FormType.baby_dedication` defined but form hidden |
| **Children's Ministry** (dept + `child` member flows) | no children's cohort yet | keep `child` member type in the enum for data integrity, but hide the children's department and any child-specific screens |

**"Dormant" means:**
- The **enum values and data shape stay Kairos-correct** (so if KP2 later needs them, or on
  migration, they map with no rework). We do **not** delete them from the type system.
- They are **hidden from navigation and forms** and excluded from dashboards/counts.
- A **single config flag per system** (e.g. `FEATURES.babyDedication = false`) reactivates
  each one when the demographic changes — no code change, just flip the flag.
- **Keep active:** First-Time Visitor, Altar Call, Baptism, Testimony (§5.9) — these fit a
  young-adult congregation.

### 5.11 Branches / Regions — **single branch only; do NOT build multi-branch**
**Decided:** KP2 is one branch (KP2 Birmingham). **Skip all multi-branch / regions
features** from the Kairos docs — no "All Branches" filters, no regions, no branch
switching. Keep only a single implicit branch identity so a future migration can stamp
`branch = "KP2 Birmingham"` on the rows. Treat every "branch-scoped" rule in the Kairos
docs as simply "the whole system" here. Anything in the docs that only exists to serve
multiple branches is out of scope.

---

## 6. Roles & permissions — collapse 8 → `admin`/`member` + grants + honorific

The repo revealed Kairos's **actual** model (RBAC Phase 4c) is even simpler than the docs
imply. There are only **two system roles**:

| System role | Meaning |
|---|---|
| `admin` | break-glass / full access |
| `member` | everyone else |

Everything else — "Pastor", "Leader", "Elder" — is **not** a role. It is:
- an **honorific title** (`members.honorific`), for display, and
- one or more **explicit capability grants** in the **`member_roles`** table (what the
  person can actually do, scoped to a department/fellowship).

So a "Department Leader" = a `member` who **holds a lead grant on their department**.

**Collapse KP2's 8 roles like this:**

| KP2 role (today) | System role | Honorific | Grant (in `member_roles`) |
|---|---|---|---|
| `system_admin` | `admin` | — | all |
| `org_head` | `member` | Main Pastor | branch-wide + safeguarding inbox |
| `admin_dept` | `member` | — | lead of *Admin* dept + attendance-record + welfare inbox |
| `leader` | `member` | (optional) | lead/deputy of their dept |
| `nb_leader` | `member` | — | lead of *New Believers* dept |
| `followup_leader` | `member` | — | lead of *Follow-Up Team* dept |
| `nb_member` | `member` | — | member of New Believers dept (no grant) |
| `followup_member` | `member` | — | member of Follow-Up Team dept (no grant) |

**Principle:** access = **grant + context**, derived from department/fellowship membership
and lead/deputy status — not a bespoke role per department. Rework `ROLE_NAV_ITEMS` /
`ROLE_PERMISSIONS` into a **grant catalogue** (mine `packages/types/src/rbac.ts` for the
exact grant names). This is the single biggest structural simplification and the largest
cut to training surface.

Grants to model explicitly: **safeguarding inbox** (Main Pastor / Safeguarding Lead),
**welfare inbox** (System Admin), **attendance-record**.

---

## 7. Terminology & enum cheat-sheet (training + migration critical)

Every rename below must happen in **UI labels, code constants, and stored values** so the
vocabulary and the data both match Kairos.

| Concept | KP2 today | Kairos (target) |
|---|---|---|
| System role | 8 bespoke roles | `admin` / `member` + grants + honorific |
| 2nd department leader | `sublead` | **deputy** |
| Evangelism funnel | "People Flow" | **Souls Pipeline** + **New Believers** + **Follow-ups** (3 modules) |
| Soul state | `receptive` / `unreceptive` / `established` | `New` / `Following Up` / `Interested` / `Converted` / `Not Interested` / `Lost Contact` |
| Discipleship steps | first_class…fourth_class | `enrolled` / `session-1..4` / `completed` / `integrated` |
| Service days | `Wednesday` / `Sunday` (fixed) | `serviceType`: `Sunday` / `Midweek` / `Special` |
| Attendance mark | `present: true/false` (all members) | `Present` / `Late` / `Virtual` — **present-only, no Absent row** |
| Form config | "Form Integrations" | **Forms** (native capture) + **Integrations** (webhooks) kept separate |
| Form status | — | `new` / `reviewed` / `converted` / `dismissed` |
| Member type | `Serving` / `Congregation` | `member` / `attendee` / `visitor` / `child` |
| Mentor only | `assignedMentor` | **teacher** (class) + **mentor** (pastoral) |
| Stall threshold | 3 weeks | **7 days** (NB) / 7-day Critical (souls) |
| First-timer window | — | **60 days** |
| Max departments | unlimited | **2 per member** (admin override) |

*All exact stored values live in [`docs/kairos/kairos-enums.md`](./kairos/kairos-enums.md).*

Deliver this table as an in-app **"Kairos terms" tooltip set** and a one-page printed
cheat sheet (§12).

---

## 8. Migration plan (KP2 MongoDB → Kairos PostgreSQL)

There are two migrations in this plan, and they should not be confused:
- **Migration 1 — sheets & forms → KP2 CRM** (now, during the bridge). See §9.
- **Migration 2 — KP2 CRM → Kairos** (at cutover, mid-2027). This section.

Everything in the bridge is designed so Migration 2 is a rehearsed, scripted job, not a
one-off scramble.

### 8.1 Two import lanes

The repo shows Kairos has exactly **one built-in importer: members CSV**
(`POST /members/import`, needs the `branch:write` capability). Everything else must be
loaded directly into the database.

| Lane | Covers | How |
|---|---|---|
| **A — Kairos member importer** | members with complete records | CSV upload through Kairos's own Members → Import screen. **Required columns: `firstName`, `lastName`, `email`.** Optional: `middleName`, `phone`, `gender` (`Male`/`Female`), `dateOfBirth`, `address`, `city`, `emergencyContactName`, `emergencyContactPhone`, `emergencyContactRelationship`, `systemRole`, `homeBranchId` |
| **B — direct DB load script** | everything else: departments, memberships, fellowships, services + attendance, souls + follow-ups, New Believers enrolments, form submissions, outreach, members without email | A script in the `kairos-platform` clone that reads KP2's export and inserts with Drizzle into the Postgres schema (`packages/database/src/schema/*`). Kairos's database CHECK constraints reject any wrong enum value, which acts as a free validation step |

### 8.2 Data readiness — what the bridge must fix *before* cutover

These are the gaps between KP2's data today and what Kairos accepts. Each one goes into an
early phase so new data comes in clean and old data gets fixed gradually.

| # | Gap | Fix during the bridge | Phase |
|---|---|---|---|
| 1 | **Single `name` field.** Kairos needs `firstName` / `lastName` | Split names (script + manual review of odd cases). Capture first and last name separately on every form from now on | 0 |
| 2 | **Missing emails.** The importer requires email, and the altar-call and sign-in sheets often lack it | Ask for email on every native form (optional but prompted). People who never give an email go in through **Lane B** as attendees or souls instead of the importer. Show a **"missing email" count** on the admin dashboard as a data-quality measure | 0 → ongoing |
| 3 | **No stable IDs** beyond Mongo `_id` | Add a `uuid` to every entity | 0 |
| 4 | **Enum mismatch** | Store only Kairos values (§7, `kairos-enums.md`) | 0–2 |
| 5 | **Embedded data** (souls inside Member) | Separate collections shaped like Kairos join tables (member↔department, member↔fellowship, soul↔program) | 2 |
| 6 | **Duplicate people** (same person submits the form several times, phone typos) | Normalise phones (UK `07…` ↔ `+44 7…`). Flag possible duplicates by same phone, same name, or near-identical spelling (the rules the Life Decisions report already applies by hand). Add a **merge screen** | 1 |
| 7 | **Birthdays as free text** (e.g. `02/07/09`) | Store `dateOfBirth` as an ISO date. This drives under-16 protection (§11) | 1 |
| 8 | **KP2-only fields** with no Kairos column (school/university, rededication vs new commitment, member category, Core Team) | Keep a **field-gap register**. Store these in a `legacy` sub-object and migrate them into Kairos notes or tags | 0 → ongoing |
| 9 | **Personal Soul Tracker data lives in each leader's browser** (localStorage) | Add an "export my tracker" button and import entries into the Souls Pipeline **before** the tracker is retired. Otherwise the data is lost | 2 |

### 8.3 Collection → table map

| KP2 (Mongo) | Kairos (Postgres) | Lane | Notes |
|---|---|---|---|
| `Member` | `members`, `member_roles` (+ `honorific`) | A, or B if no email | name split, `memberType` remap, roles → grants (§6) |
| `DepartmentRole` + department labels | `departments`, `branch_departments`, `department_members` | B | label kept, `ministryType` underneath (§5.1); `sublead` → deputy |
| Fellowships (new) | `fellowships`, `fellowship_members`, `fellowship_meetings`, `fellowship_meeting_attendance` | B | |
| `Attendance` + `Register` | `services`, `service_attendance` | B | **export present rows only** as `Present`/`Late`/`Virtual` |
| Souls + `SoulUpdate` | `souls`, `follow_ups`, `mentor_followups` | B | 6-value `SoulStatus` |
| NB journey fields | `new_believers` | B | `enrolled` … `integrated` |
| Form submissions | `form_submissions` | B | `FormType` / `FormSubmissionStatus` values |
| Outreach (new) | `outreach_programs`, `outreach_participants` | B | |
| `Concern` | follow-up concern flags + Kairos concerns inbox | B | confirm the target table against the Concerns doc page |
| `AuditLog` | `audit_log` | B (optional) | or archive as a file |
| `Message`, `Session`, seed/test data | — | not migrated | archive export only |

### 8.4 Rehearsal, cutover, rollback

1. **Monthly dry runs from Phase 2 onward**, into your local `kairos-platform`
   (`docker compose`). Reconcile counts after each run: members, souls by status, NB by
   stage, attendance rows per service, department rosters. Fix the source data, not the
   script output.
2. **Validation checklist:** counts match, no orphan references, every enum accepted by
   the DB constraints, minors correctly flagged, no test or seed records.
3. **Cutover day:** put KP2 into read-only mode → final export → Lane A + Lane B import →
   smoke test with 2–3 department leaders → repoint front-desk QR codes and form links to
   Kairos.
4. **Rollback:** KP2 stays intact in read-only mode for 30 days. If Kairos has a blocking
   issue, reopen KP2 writes and re-run the import later.
5. **Data protection:** this is church personal data, including minors. Keep exports out
   of git (add `exports/` to `.gitignore`), store them only on church-controlled storage,
   and delete KP2 database copies once the archive window closes.

---

## 9. Current sheets & forms → KP2 CRM (integration roadmap)

KP2 Birmingham currently runs on Microsoft Forms, Excel and Word. The bridge should
**absorb** these sources. They should not run alongside the CRM indefinitely.

### 9.1 Inventory (column names only; no personal data copied)

| Source in use today | What it is | Columns | CRM target | Kairos target |
|---|---|---|---|---|
| **KP2 Birmingham Sign In Form** (Microsoft Forms → Excel, ~205 responses) | first-timer / service sign-in | MS Forms metadata (ID, start/completion time, email, name), **Full Name, Phone Number, Address, Birthday, School/Sixth Form/College/University, Who invited you** | First-Time Visitor form + service attendance (`Present`) + attendee record | `first_time_visitor` (fields: name, gender, `isUnder16` + guardian, email, phone, interest, `howDidYouHear`, `invitedBy`) |
| **Altar-call sign-up form** + **Life Decisions Report** (Excel: Summary / Individuals / Monthly Breakdown / New vs Rededication) | salvation & rededication responses, deduplicated by hand | **Name, Phone Number, First Recorded Date, Month, Decision Type** (New commitment / Rededication), **First Time at KP2?, Times Submitted** | `altar_call` submission → Soul (`Converted`) → New Believers (`enrolled`). The report becomes **auto-generated**, with dedup built in | `altar_call` → souls → new_believers |
| **NB Monthly Summary** (Word template) | monthly discipleship report | sessions completed per week, week-on-week change, completers, joined a department (mentee, mentor, department, still attending?) | **auto-generated monthly NB report** from the pipeline, exportable to PDF/Word | NB pipeline + reports |
| **Departmental Reports** (monthly PDFs, e.g. Aug/Sep) | per-department monthly report | *to inspect* | generated department report (roster, attendance, follow-ups) | department + reports |
| **New Believer's Mentors Handbook** | training material | — | link from in-app help; rename classes to the Session 1–4 titles | training |
| Leaders' meeting minutes, ClickUp | meetings / task tracking | — | **out of scope** — keep as they are | — |

**Field gaps to record in the register (§8.2 #8):** *School/University* and *Decision type
(rededication)* have no Kairos column, so they are kept as KP2 `legacy` fields. *Address*
and *Birthday* go onto the member record (`address`, `dateOfBirth`), not the form.

### 9.2 Integration sequence

| Step | What | Phase |
|---|---|---|
| 1. **Inventory & owners** | Confirm every live sheet or form, who maintains it, and freeze its columns | 0 |
| 2. **Import screens** | One importer per source, built on Kairos's import pattern: show the expected CSV shape, upload state, a partial-error summary, the resulting counts, and a **duplicate preview** before commit | 1 |
| 3. **Backfill history** | Import Sign-In responses (from Jan 2026) and altar-call responses (from Dec 2025) with dedup and merge | 1–2 |
| 4. **Bridge live intake** | Keep the Microsoft Forms running for now, but stream new responses into the CRM: Power Automate *"When a new response is submitted"* → HTTP POST to `/api/webhooks/form` (the existing Integrations endpoint). No re-keying | 1–2 |
| 5. **Switch to native forms** | Front-desk QR codes and links point to the CRM's own First-Time Visitor and Altar Call forms. Retire the Microsoft Forms and keep the old sheets as a read-only archive | 3 |
| 6. **Replace manual reports** | Generate the NB Monthly Summary, Life Decisions and departmental reports from CRM data. Run manual and generated reports **side by side for one month**. Once the numbers agree, stop the manual ones | 2–3 |

---

## 10. Style & UX rework — adopt the Kairos design system

Kairos's `DESIGN.md` sets the visual language (*"The Modern Sanctuary"*: calm, structured,
purple/gold). If KP2 looks like Kairos, leaders will find their way around Kairos on day
one. **We restyle; we do not port to Next.js.**

| Area | Kairos rule | KP2 change |
|---|---|---|
| **Colour tokens** | primary purple `#6D28D9`; deep purple `#451ebb`/`#5d3fd3`; header purple `#3b0764`/`#4c1d95`; gold `#D97706`/`#f8b537`; emerald `#059669`; rose `#E11D48`; surface `#f9f9f9`; text `#1a1c1c` | Define these as Tailwind v4 `@theme` tokens in `index.css`. Replace hard-coded blue/purple/amber/teal (e.g. `CATEGORY_STYLES`). No navy headers |
| **App shell** | left sidebar (desktop), slide-out (mobile), role-filtered nav, profile/settings **at the sidebar bottom**, translucent + `backdrop-blur` | Move user/logout/notification prefs out of `TopBar` into the sidebar footer. Add a mobile slide-out |
| **Nav names & order** | Kairos sidebar vocabulary | Rename and reorder to Dashboard · Members · Attendance · Fellowships · Departments · New Believers · Follow-ups · Concerns · Outreach · Forms · Souls Pipeline · Profile |
| **Surfaces & shape** | tonal layering, no cards inside cards, radius ≤ 8px, ambient shadows, no decorative dividers | Audit existing cards and tables |
| **Typography** | Inter; metrics `text-3xl`; headings `text-base`–`text-xl`; small semibold muted labels | Apply globally |
| **Components** | `@kairos/ui` (Shadcn) Button with purple gradient, Input with purple/gold focus, `CustomSelect` (no native `<select>`), `DateSelect` (no native date inputs), lucide icons, Recharts multi-colour palette | `@kairos/ui` can't be imported directly (it's tied to the monorepo/Next), but **Shadcn/ui works with Vite**. Install it, mirror Kairos's Button/Input/Select/DateSelect styling, and add `lucide-react` |
| **Page patterns** | dashboards: stat row first; detail pages: header + tabs; approval pages: identity, status, approve/reject; import pages: CSV shape + error summary + counts | Use these for every new screen (join requests, submissions, importers) |
| **Accessibility** | no overflow on mobile, stable control sizes, `aria-label` on icon buttons, contrast in light and dark | Include in each screen's definition of done |

**Order of work:** tokens + shell first (Phase 0–1), so every rebuilt screen is born in
Kairos style. Remaining screens are restyled when their module is reworked. There is no
separate "big restyle" phase.

---

## 11. Systems rework (beyond the feature modules)

| System | Today | Rework |
|---|---|---|
| **Authentication** | Quick-login test presets + Cognito scaffolded but not connected | Real login must exist before go-live: finish Cognito (or a simpler email login). **Remove the quick-login presets from production.** Map users to `admin`/`member` + grants (§6) |
| **Notifications** | Fully stubbed — nothing sends | Turn on **email first** (SES is already scaffolded); SMS optional. Shape events and preferences like Kairos's `notification_events` / `notification_preferences` |
| **Background jobs** | `autoTransfer` NB↔FU, 3-week inactivity, reminders | **Retire `autoTransfer`.** Move stall rules to 7 days. Add 60-day first-timer queue expiry and the dormant-attendee archive job |
| **Personal Soul Tracker** | browser localStorage, per leader | Export → import into the Souls Pipeline, then retire (§8.2 #9) |
| **Messages** | internal messaging + auto alerts | Keep, but don't train on it heavily. Kairos leans on notifications |
| **Reporting** | ad-hoc charts | Report generator for NB monthly, Life Decisions and departmental reports, with PDF/CSV export (§9) |
| **Data quality tools** | none | Duplicate-merge screen, missing email/phone report, name-split review queue |
| **Under-16 protection** | none | **Stays active even with Children's Ministry dormant.** Kairos treats anyone **under 16** (not 18) or typed `child` as a protected minor: records redacted from unauthorised users, guardian contact captured, no minor logins. The sign-in sheet's school/sixth-form answers show teenagers attend, so this is needed now |
| **Audit log** | member/soul changes | Keep. Align fields to Kairos `audit_log` |
| **Seed/test data** | 248 fictional members | Rebuild the seed in Kairos shape for dev. Make sure no seed data can reach production |
| **Hosting & backups** | Atlas | Confirm production environment, Atlas backups and a restore test before go-live |

---

## 12. Training plan (3–4 month horizon)

Kairos is easy; the risk is **habits that don't transfer**. Train the Kairos way *now*.

- **Role-based quick guides (1 page each):** Admin, Pastor, Leader, Member — screenshots
  of the *renovated* KP2 using Kairos vocabulary.
- **Terminology cheat sheet** (§7) — printed + in-app tooltips mirroring the Kairos docs.
- **Flow walkthroughs** for the genuinely new flows (these are where mistakes happen):
  - Capturing a soul & progressing the pipeline
  - Working the three Follow-up queues + raising concern flags
  - Running a service check-in with first-timer flagging
  - Front-desk forms → Submissions review
  - Department join-request approval
- **In-app help** — short "?" popovers on each screen quoting the matching Kairos doc, so
  leaders are reading the real Kairos guidance against KP2 screens.
- **Train department leaders first** (they drive adoption), then front-desk/Admin team on
  the native forms, then a short congregation-wide note about their Profile.
- **Mentors Handbook** — update class names to the Session 1–4 titles so the handbook and
  the screens use the same words.
- **Parallel-run checkpoint** before Kairos cutover: confirm every KP2 screen has a Kairos
  equivalent and the team recognises it.

---

## 13. Master roadmap (dated)

Five workstreams run in parallel: **Build** (modules), **Style**, **Sheets & Forms**
(Migration 1), **Migration 2** prep, and **Training**. Dates assume work starts the week of
**3 Nov 2026**, with a lighter Christmas period. Each phase ends with something leaders
can actually use.

| Phase & dates | Build | Style | Sheets & Forms | Migration 2 prep | Training |
|---|---|---|---|---|---|
| **0 — Foundations**<br>3 – 16 Nov | enum/terminology sweep; roles → `admin`/`member` + grants; UUIDs; name split; feature flags for dormant systems; real auth started | Kairos tokens in Tailwind; new sidebar shell + nav names | inventory + owners; freeze columns | field-gap register; `exports/` git-ignored | terminology cheat sheet draft |
| **1 — Daily core**<br>17 Nov – 14 Dec | Attendance (services, `Present`/`Late`/`Virtual`, first-timer flag); Departments (labels + `ministryType`, deputy, join requests, max 2); duplicate merge; ISO birthdays; under-16 protection | restyle Attendance, Departments, Members | importers built; **backfill Sign-In history**; Power Automate → webhook live intake | — | train dept leaders on Attendance + Departments |
| **2 — Souls funnel**<br>15 Dec – 25 Jan *(lighter over Christmas)* | Souls Pipeline; New Believers (sessions, teacher, Sessions manager); Follow-ups (3 queues, Contact/Visit, concern flags); Fellowships (5–6 groups); Soul Tracker export → retire; jobs reworked | restyle as built | **backfill altar-call history**; generated NB Monthly + Life Decisions reports (run side by side with manual) | **first dry run** into local Kairos | NB/Follow-Up teams on pipeline + queues; Mentors Handbook updated |
| **3 — Intake & outreach**<br>26 Jan – 22 Feb | native Forms (FTV, Altar Call, Baptism, Testimony) + Submissions + dormant archive; Outreach programs; Integrations screen; email notifications on; production auth live | restyle remaining screens; accessibility pass | **switch front desk to native forms**; retire Microsoft Forms; departmental reports generated | dry run #2 | front desk/Admin team on forms; congregation note |
| **4 — Steady state & cutover prep**<br>23 Feb → mid-2027 | Souls Dashboard; dashboard/report polish; fixes from use | — | stop manual reports once numbers agree | **monthly dry runs**; reconcile; cutover checklist; read-only mode tested | refreshers; parallel-run checkpoint |
| **Cutover**<br>when Kairos is ready (target mid-2027) | KP2 read-only | — | — | final export → Lane A + B import → smoke test → repoint QR codes and links | go-live support |

*Effort note:* Phases 0–1 are mostly refactors of existing code. Phase 2 is the largest
(new pipeline and queue logic). Phase 3 adds new modules. Phase 4 is scripting, rehearsal
and polish. If time gets tight, Outreach and generated departmental reports are the first
items to slip. Attendance, Departments, the souls funnel and Forms stay protected.

---

## 14. Decisions (resolved)

1. **Department mapping** — ✅ keep KP2's local names as display labels with a Kairos
   `ministryType` stored underneath each department. (§5.1)
2. **Self check-in QR** — ✅ **out of scope.** Leader/admin check-in only. (§5.2)
3. **Fellowships** — ✅ **in scope, real:** KP2 Birmingham runs ~5–6 fellowships. (§5.5)
4. **Scope & timeline** — ✅ build the modules called out (Departments, Attendance, New
   Believers, Follow-ups, Souls Pipeline, Fellowships, Forms, Integrations, Outreach) on
   the stated 3–4 month horizon. **All multi-branch / regions functionality is out of
   scope.** (§5.11)
5. **Repo** — ✅ cloned to `C:\Users\Musa\kairos-platform` for reference + personal
   run/test. Enum crib sheet in progress (§3).
6. **Dormant systems** — ✅ Marriages, Baby Naming, Baby Dedication, and Children's
   Ministry are **built-to-map but hidden behind feature flags** (young congregation;
   oldest member 29, one married). (§5.11a)

---

## 15. Docs still to be added (will refine this plan)

You mentioned adding HTML versions of each Kairos doc page. Priority pages that will
tighten the **⟳ pending** sections above:

- Souls Dashboard · Membership · Members · Fellowships · Reports / Attendance Reports
- Roles & Permissions · Capability Reference · Approvals · Settings
- Core Concepts · Member Lifecycle · Department Administration

Drop them anywhere under the project (e.g. `CRM/docs/kairos/`) and I'll fold them in.

---

## 16. Change log & code review findings

### 16.1 Most recent push — `be16385` "Kairos Migration plan" (2026-11-03, `origin/main`)

12 files, +967 / −37. Code changes (8 files, +361 / −37), which is the scope of the
ultrareview below:

| Area | Change | Kairos relevance |
|---|---|---|
| `Server/Routes/auth.js` | Cognito groups → app role + department mapping (`ROLE_PRIORITY`, first match wins; NB/FU roles get a fixed department, others use `custom:department`). Unmatched users fall back to `nb_member`. Session cookie is `SameSite=None` in production (cross-domain Amplify ↔ API). Logout redirects to `FRONTEND_URL/login`. | Interim. §6 collapses the 8 roles to `admin`/`member` + grants, so this mapping is a bridge and will be replaced. |
| `Server/config.env` | Trailing slash removed from `FRONTEND_URL`. | — |
| `Server/services/notifications.ts` | New AWS SNS helpers (SMS, topic email, admin/leader/reminder notifications). Not wired in yet. | Feeds §11 "email notifications on" (Phase 3). |
| `src/App.jsx` | Uses the server-side role (default `nb_member`, was `system_admin`). Explicit logout lands on `/login`. | — |
| `src/Components/Login/Login.jsx`, `Sidebar.jsx` | "Back to Landing Page" links. | — |
| `MembersTable.jsx`, `MemberDetailPage.jsx` | Row click opens the member detail page (no more edit modal). Delete with confirmation, gated on `canManageMembers`. | Matches the Kairos Members → Profile flow (§5.10). |

Docs added in the same push: this plan, `docs/kairos/kairos-enums.md`, and the
Production Approval Report (.docx/.pdf).

> ⚠️ **Secrets in git.** `Server/config.env` is tracked and pushed with live values
> (Cognito client secret, session secret, and likely Twilio/AWS keys). This predates
> `be16385` but is still exposed on `origin/main`. Action: rotate those credentials,
> `git rm --cached Server/config.env`, add it to `.gitignore`, and keep secrets in the
> EC2 environment / a secrets store. This must be closed before the Phase 3
> "production auth live" milestone.

### 16.2 Ultrareview of `main` (2026-11-03) — 10 findings

The cloud review covered the 8 code files in `be16385`. Findings are ranked by real-world
risk, not by the review's labels: a finding marked *pre-existing* existed before this
push, but several of those are the most dangerous items. "Phase" is where the fix
lands in the §13 roadmap. **P0 = fix now, before anything else ships.**

#### Security — fix before the next deploy

| # | Finding | Where | What goes wrong | Fix | Phase |
|---|---|---|---|---|---|
| S1 | **`/api/auth/dev-login` is open in production** *(pre-existing, made worse by this push)* | `Server/Routes/auth.js:244-265` | No env/secret gate; role comes from the request body. Now that the production cookie is `SameSite=None`, a dev-login session survives the cross-site fetch. **Anyone can get a working `system_admin` session** via the Quick Login presets or one POST, bypassing Cognito. | Refuse dev-login when in production; hide the Quick Login presets in production builds. | **P0** |
| S2 | **Live secrets committed** *(pre-existing)* | `Server/config.env:5-10` (+ Twilio below) | Anyone with repo access can read the Cognito client secret, `SESSION_SECRET` and Twilio creds, then impersonate the OAuth client, forge sessions or send SMS. | Rotate all of them; `git rm --cached`; `.gitignore`; commit a `config.env.example`; load from EC2 env. | **P0** |
| S3 | **Unmatched Cognito users get `nb_member` access** *(pre-existing)* | `Server/Routes/auth.js:40`, `src/App.jsx` | No group, a not-yet-assigned invitee, or a case typo (`NB_Member`) → session with role `nb_member` and dept New Believers → sees My Souls / Messages / Concerns. | No matching group → redirect `?error=no_role` and no session. Remove the frontend `\|\| 'nb_member'` default. Superseded later by §6 grants. | **P0** |
| S4 | **Member deletions logged as "System"** *(pre-existing, newly exposed)* | `MemberDetailPage.jsx:102` → `MembersContext` → `api.js:48-50` | The new Delete button is the first UI delete path, but no actor is sent, so `members.js:210-211` writes `performedBy: 'System'`. The most destructive action has no audit trail. | Pass `_performedBy` / `_performedByRole` from `useUser()` through `deleteMember` (and create/update). | 0 — Foundations |

#### Bugs introduced by this push

| # | Finding | Where | What goes wrong | Fix | Phase |
|---|---|---|---|---|---|
| B1 | **Failed delete looks like success** | `MemberDetailPage.jsx:99-110`, `MembersContext.jsx:89-95` | `deleteMember` swallows API errors and removes the member locally anyway. The user is navigated away with no error; the member reappears on reload. | Rethrow in `deleteMember`; update local state only after the API succeeds; show an error in the confirm dialog. | **P0** |
| B2 | **Production logout may hit a Cognito error page** | `Server/Routes/auth.js:232` | `logout_uri` is now `FRONTEND_URL/login`. If that exact URL isn't in the app client's allowed sign-out URLs, every logout ends on `redirect_mismatch`. | Register `https://main.d30xw13ve8j5fn.amplifyapp.com/login` in Cognito **before** deploying (or revert to the registered origin). | **P0** (config) |
| B3 | **Display name / identity becomes a UUID** | `Server/Routes/auth.js:180` | `cognito:username` is always present, so the email fallback is dead. With an email-username pool it's a UUID, and `user.name` is the identity key for mentor assignment, My Souls filtering, DM sender checks and notifications, so existing records stop matching. | Order: `name \|\| email \|\| cognito:username`; require/populate the `name` attribute. Long-term: key on user id (§6/UUIDs). | **P0**; proper fix in 0 — Foundations |
| B4 | **`admin_dept` can't open members from the dashboard** | `MembersTable.jsx:155`, `src/routes.jsx:72`, `App.jsx:29-41` | Rows go to `/all-members/:id`, which only roles with an "All Members" nav item get. `admin_dept` is bounced back to `/dashboard` and can no longer view or edit anyone (previously the modal worked). | Navigate to a detail route the role can use, or keep the modal for roles without that route. Revisit when roles → grants (§6). | 0 — Foundations |
| B5 | **Production cookie fix depends on `NODE_ENV`, which nothing sets** *(pre-existing)* | `Server/Routes/auth.js:14, 201-204` | `npm start` is plain `node index.js`, and `config.env` has no `NODE_ENV`. If EC2 doesn't inject it, the cookie stays `Lax`/non-Secure, `/auth/me` 401s, and every login bounces back to the landing page. | Explicit `COOKIE_CROSS_SITE=true` (or set `NODE_ENV=production` in the EC2 service). **Check this together with S1:** turning this on without fixing S1 opens the dev-login hole. | **P0** (with S1) |
| B6 | **Sidebar "Landing Page" link does nothing** *(nit)* | `Sidebar.jsx:74` | `/` isn't mounted for logged-in users, so the catch-all redirects straight back to the default page. | Mount a `/` → `LandingPage` route in the authenticated router, or drop the link. | 0 — Foundations |

#### Recommended order

1. **S1 + B5 together:** gate dev-login and make the cookie mode explicit.
2. **S2:** rotate secrets and untrack `config.env`.
3. **S3, B2, B3:** auth correctness before more staff are invited (register the logout URL, fix the name fallback, refuse unmatched users).
4. **B1, S4:** delete error handling and audit actor.
5. **B4, B6:** routing fixes, folded into the Phase 0 roles → `admin`/`member` + grants rework, which replaces the label-based route filter that causes B4.

---

## 17. Phase 0 — implementation log

Phase 0 has started with the auth fixes. Full change log, variables, the sections you
can manipulate, the manual steps (rotate secrets, register logout URL, go-live switch)
and the login test results live in a dedicated document:

**→ [docs/kairos/PHASE_0_CHANGES.md](kairos/PHASE_0_CHANGES.md)**

**Audit 2026-12-08 — Phase 0 is NOT complete.** Only the auth workstream ("real auth
started") is done, out of six Phase 0 Build items. The enum/terminology sweep,
roles → `admin`/`member` + grants, UUIDs, name split and feature flags are all still
outstanding, as are the Style, Sheets-inventory and field-gap-register columns. Two items
have been carried for a month: the **four exposed secrets are still not rotated**
(verified by hash against `be16385`) and the auth work is **still uncommitted**.
Phase 1 readiness and the full change outline: **[docs/kairos/PHASE_1_PLAN.md](kairos/PHASE_1_PLAN.md)**.

Status at 2026-11-09 (auth workstream):

- ✅ **Done in code, tested (5/5 login tests pass):** S1 (dev-login gated), S3 (unmatched
  users refused), B1 (failed delete surfaces an error), B3 (identity name order),
  B5 (explicit cross-site cookie flag), S4 (delete audit actor), plus `/me` session
  expiry and structured auth logging. New pure-logic module `Server/auth/authLogic.js`
  with `Server/tests/auth.test.js`.
- ⚠️ **Needs a manual step by you:** S2 (secrets untracked + template added — **rotate the
  keys**), B2 (**register `${FRONTEND_URL}/login`** in Cognito sign-out URLs).
- ⏳ **Next in Phase 0:** session enforcement on data routes (`credentials: 'include'` +
  `requireAuth`), roles → `admin`/`member` + grants (§6), B4/B6 routing, UUIDs/name split.
