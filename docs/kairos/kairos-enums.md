# Kairos canonical enums & schema crib sheet

**Source:** `kharis-min-tech/kairos` @ `C:\Users\Musa\kairos-platform`
`packages/types/src/enums.ts` · `packages/database/src/schema/*`
**Pulled:** 2026-11-03

> These are the **real stored values** Kairos uses. KP2 CRM should store **exactly these
> strings** so migration needs no translation. Where KP2 currently uses different values,
> see the "KP2 today" column.

---

## System roles (RBAC Phase 4c — the big surprise)

Kairos collapsed system roles to a **two-value binary**. Everything else is grants +
honorifics.

| Value | Meaning |
|---|---|
| `admin` | break-glass / full access |
| `member` | everyone else |

- **Pastor / Leader / Elder are NOT system roles.** They are:
  - **honorific titles** → `members.honorific` column, and
  - **explicit capability grants** → `member_roles` table (what the person can actually do).
- `LeadershipRole` enum (separate, for branch leadership): `Main Pastor`, `Elder`.

**KP2 impact:** our "collapse 8→4" is actually **collapse 8 → `admin`/`member` + grants +
honorific**. A Leader is a `member` who holds a grant on their department. See `rbac.ts`
for the grant catalogue (to be mined next).

---

## Members

`MemberType`: `member` · `attendee` · `visitor` · `child`
- `member` = completed the **4-week membership class** (`members.membershipClassCompletedAt`)
- `attendee` = attached but hasn't completed the class (self-signups, captured souls land here)
- replaces old `prospect`

`Gender`: `Male` · `Female`
`MemberApprovalStatus`: `pending` · `approved` · `rejected`

**KP2 today:** `memberType` = `Serving`/`Congregation`; categories = normal/university/
coreTeam/children. → Map: Congregation→`attendee` or `member` (by class status);
children category→`child`; "Serving" is department membership, not a member type.

---

## Service attendance (present-only!)

`ServiceType`: `Sunday` · `Midweek` · `Special`
`ServiceAttendanceStatus`: `Present` · `Late` · `Virtual`
- **No `Absent`.** A service-attendance row exists **only for people who attended.**
  Absence is inferred (no row). *(The generic `AttendanceStatus` enum — `Present`/`Absent`/
  `Excused`/`Late` — is used elsewhere, e.g. fellowship/session attendance, not service.)*

**KP2 today:** `present: true/false` for every member each service day (Wed/Sun). → For
migration, export only `present` rows as `Present`/`Late`/`Virtual`; keep KP2's absence
tracking internally for the bridge's heatmap/streak features.

---

## Souls pipeline

`SoulStatus`: `New` · `Following Up` · `Interested` · `Not Interested` · `Converted` · `Lost Contact`
`ContactMethod`: `Phone Call` · `Text Message` · `Email` · `WhatsApp` · `In-Person Visit` · `Other`
`ContactStatus`: `Successful` · `No Answer` · `Wrong Number` · `Call Back Later` · `Not Interested` · `Interested`

**KP2 today:** `soulStatus` = receptive/unreceptive/established → remap to the 6 above.

---

## New Believers

`NewBelieverStage`: `enrolled` · `session-1` · `session-2` · `session-3` · `session-4` · `completed` · `integrated`
- `integrated` = Kairos's "Joined a Department" final stage (stored value is `integrated`).
- `NEW_BELIEVER_STAGES` export gives the ordered array.

**KP2 today:** journey steps mentor_assignment/first_class…fourth_class/completed →
remap: there's no `mentor_assignment` stage (mentor is an assignment, not a stage); use
`enrolled` as the entry stage.

---

## Forms & data capture

`FormType`: `altar_call` · `baptism` · `testimony` · `baby_naming` · `baby_dedication` · `first_time_visitor`
- Note: the docs' "New Believers Class" form = **`altar_call`** here.
`FormSubmissionStatus`: `new` · `reviewed` · `converted` · `dismissed`
- (Docs said Pending/Reviewed/Actioned — actual values differ; use these.)

---

## Departments (richer than the docs page)

Kairos departments have a **full applicant pipeline**, plus uniforms and rotas.

`DepartmentJoinRequestStatus`: `applied` · `interview_scheduled` · `interviewed` · `offered` · `probation` · `active` · `rejected` · `withdrawn` · `probation_failed`
`DepartmentInterviewFormat`: `in_person` · `virtual`
`DepartmentInterviewOutcome`: `pass` · `fail` · `pending`
`DepartmentOfferResponse`: `accepted` · `declined`
`DepartmentProbationOutcome`: `passed` · `failed` · `pending`
`UniformGenderTarget`: `Male` · `Female` · `Unisex`

**Bridge note:** the full interview→offer→probation pipeline is likely heavier than KP2
needs for 3–4 months. Store the `active`/`applied`/`rejected` subset at minimum so data
maps; treat the middle states as optional. Uniforms = out of scope.

---

## Fellowships

`FellowshipType`: `K-Groups` · `Kharis Express` · `New Breeds` · `Kharis on Campus` · `Kharis on Campus Colleges`
- These are real Kharis fellowship brands — KP2 Birmingham's ~5–6 fellowships should map
  onto these types (same "label over type" pattern as departments).

---

## Rota / scheduling (OUT OF SCOPE for the bridge)

`RotaRecurrence` `Weekly`; `RotaInstanceStatus` Draft/Published/Completed/Cancelled;
`RotaAssignmentStatus` Assigned/Confirmed/Declined/Swapped/Open; `RotaSwapRequestStatus`
pending/approved/rejected/cancelled. — Serving-schedule feature; not in KP2's named scope.

`BranchType` Main/Satellite/Cell/Campus/Online — **out of scope** (single branch).

---

## Schema files available to mine for field-name parity

`packages/database/src/schema/`:
- Core: `members.ts`, `member-roles.ts`, `roles.ts`, `branches.ts`, `regions.ts`
- Departments: `departments.ts`, `department-members.ts`, `department-join-requests.ts`,
  `department-followups.ts`, `branch-departments.ts`
- Fellowships: `fellowships.ts`, `fellowship-members.ts`, `fellowship-meetings.ts`,
  `fellowship-meeting-attendance.ts`, `fellowship-join-requests.ts`, `fellowship-followups.ts`
- Attendance: `services.ts`, `service-attendance.ts`
- Souls / NB: `souls.ts`, `new-believers.ts`, `follow-ups.ts`, `mentor-followups.ts`
- Outreach: `outreach-programs.ts`, `outreach-participants.ts`
- Forms: `form-submissions.ts` (+ `packages/types/src/form-engine.ts`)
- Other: `audit-log.ts`, `consent-records.ts`, `member-health-records.ts`,
  `notification-events.ts`, `notification-preferences.ts`, rota/uniform tables
- RBAC grant catalogue: `packages/types/src/rbac.ts` ← **mine next for the grant list**

**Reference docs in repo root:** `ERD_OVERVIEW.md`, `FUNCTIONAL_VALIDATION.md`,
`ADMINISTRATION.md`, `DESIGN.md`.
