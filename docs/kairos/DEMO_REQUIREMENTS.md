# KP2 CRM — Year-End Demo: requirements & scope

**Written:** 2026-12-08 · **Demo target:** week of 29–31 Dec 2026 · **Working time: ~3 weeks, including Christmas**
**Goal:** finish Phase 0 and show a credible Kairos-shaped CRM (Phase 1 + the flagship Phase 2 screen) to leadership.
**Related:** [PHASE_0_CHANGES.md](PHASE_0_CHANGES.md) · [PHASE_1_PLAN.md](PHASE_1_PLAN.md) · [CHANGE_LOG.md](CHANGE_LOG.md) · [plan §13](../KAIROS_ALIGNMENT_PLAN.md)

---

## 1. The scheduling reality (read this first)

The roadmap in §13 gave Phases 0–2 **twelve weeks** (3 Nov – 25 Jan) and calls Phase 2
*"the largest (new pipeline and queue logic)"*. We have **about three weeks**, over
Christmas, and Phase 0 is one-sixth done.

**Phases 0, 1 and 2 cannot all be completed at full scope by 31 December.** Trying would
produce a half-working system across nine modules instead of a convincing demo.

**So this document splits the work in two:**

- **DEMO TRACK** — what leaders will actually *see and touch*. Built, tested, demoable.
- **DEFERRED TO JANUARY** — the data-integrity plumbing that is invisible in a demo but
  essential before real production use.

A demo's job is to prove the Kairos mental model (same terms, same screens, same flows),
not to be migration-complete. That is exactly what §1 of the alignment plan says Phase
0–2 are *for* — training transfer. So the cut below is aligned with the plan's own intent.

---

## 2. Demo track — what gets built

### 2.1 Phase 0 close-out (week 1: 8–14 Dec)

| # | Item | Why it's in the demo | Cost |
|---|---|---|---|
| P0-A | **Enum/terminology sweep** — Kairos enum values + field names across constants and models | Leaders see Kairos vocabulary everywhere. Highest training value per hour. | Low |
| P0-B | **Roles → `admin`/`member` + grants + honorific** (§6) | Unblocks Departments permissions; stops us writing permissions twice. | Medium |
| P0-C | **Feature flags for dormant systems** (§5.11a) | *Hides* Marriages, Baby Naming/Dedication, Children's Ministry so the demo shows no half-built screens. Cheap and makes the demo cleaner. | Low |
| P0-D | **Kairos tokens in Tailwind + sidebar shell & nav names** (§10) | The single most visible change. Without it, it still looks like old KP2. | Medium |

### 2.2 Phase 1 demo slice (week 2: 15–21 Dec)

| # | Item | Notes |
|---|---|---|
| P1-A | **Departments**: `Department` model with `label` + `ministryType`, `branch`, `startDate`, `description`, `active`; add `Host Team`; rename `sublead` → `deputy` (10 files) + enforce deputy ≠ lead | Self-contained, lower risk, immediate value. Build before Attendance. |
| P1-B | **Department roster** — contact details, join dates, follow-up notes | Demoable screen. |
| P1-C | **Attendance: Service records** — new `Service` model (`serviceType` `Sunday`/`Midweek`/`Special`, date, preacher, sermon topic, expected attendance). Retires `SERVICE_DAYS` (8 files) | Core daily flow; biggest single change. |
| P1-D | **Attendance: present-only check-in** — `Present`/`Late`/`Virtual`, no `Absent` row; absence derived | ⚠️ Highest-risk item. See §4. |
| P1-E | **First-time-visitor flag at check-in** | *Must* land now — Phase 2 Follow-ups depends on it. |
| P1-F | **"My Attendance" view** — 12-week rate, last seen, punctuality split, streak | Strong demo screen, low risk (read-only). |

### 2.3 Phase 2 demo slice (week 3: 22–31 Dec, lighter)

| # | Item | Notes |
|---|---|---|
| P2-A | **Souls Pipeline board** (§5.6) | The flagship Kairos concept — the one Phase 2 screen worth demoing. |
| P2-B | **Join requests** (approve/deny + `pending` badge) | Shows the Kairos approval flow; small once grants (P0-B) exist. |
| P2-C | **Demo data seeding + rehearsal** | Realistic-looking data for the walkthrough. Non-negotiable: budget 2 days. |

---

## 3. Deferred to January (explicitly NOT in the demo)

Each of these is invisible in a demo but required before real production use.

| Item | Why deferred | Blocks |
|---|---|---|
| **UUIDs + name split** (Phase 0) | Invisible to a viewer; a big refactor of the identity key | Duplicate merge |
| **Duplicate merge** (Phase 1) | ⚠️ **Unsafe without UUIDs/name split** — merging on `name` while `name` is the identity key can repoint the wrong person's records | — |
| **ISO birthdays + under-16 protection** (Phase 1) | Safeguarding needs a real policy decision, not a default | Children's ministry data |
| **Importers, Sign-In backfill, Power Automate intake** (Phase 1) | Demo runs on seed data | Real migration |
| **NB discipleship sessions, Fellowships, Follow-up queues** (Phase 2 full) | Largest build in the whole plan | Phase 2 sign-off |
| **Production auth cutover** (`NODE_ENV=production`, disable dev-login, hide Quick-Login) | Demo runs in dev mode; dev-login is how we switch roles live on stage | Go-live |
| **Secret rotation** | ⚠️ **Your decision (2026-12-08):** current values are already invalid, so rotate when proper function starts. Still required before go-live. | Go-live |

---

## 4. Risks

1. **Attendance absence model (P1-D) — the one that can embarrass us.** Absence moves from
   *stored* (`present: false` rows) to *derived* (no row). Heatmap, streaks and
   absent-alerts all change behaviour, and leaders use those daily.
   **Mitigation:** build the derived helper first, run it side by side with the current
   numbers on real data, reconcile, and only then switch the UI over. Keep a snapshot of
   the `attendance` collection before any migration script runs.
2. **Three weeks including Christmas.** If anything slips, cut in this order:
   P2-B (join requests) → P1-F (My Attendance) → P2-A (Souls Pipeline).
   **Never cut** P0-D (tokens — the demo won't look Kairos) or P1-E (first-timer flag —
   Phase 2 breaks without it).
3. **Scope creep from the deferred list.** Anything pulled forward from §3 comes *out* of
   §2, not in addition to it.

---

## 5. Decisions taken as defaults (change these if you disagree)

You asked for defaults, documented so you can change them. Each is a one-place edit.

| # | Decision | Default taken | Where to change it |
|---|---|---|---|
| D1 | Department label → `ministryType` mapping | **Adopt the plan's §5.1 proposed mapping as-is**, incl. `Evangelism` → routed to Outreach (not a department), and several labels sharing one type (Live Visuals + Lights → `Production`) | One table in `src/data/constants.js` (`MINISTRY_TYPE_BY_DEPARTMENT`) — see CHANGE_LOG entry when built |
| D2 | `weekOf` on attendance rows | **Keep it** as a denormalised bridge field alongside `serviceId`. Cheaper, leaves 13 files untouched, and migration to pure `serviceId` stays possible later | `Server/models/Attendance.js` |
| D3 | Under-16 contact-details rule | **Deferred** — out of demo scope, so no default is set. Must be decided before any real minors' data is entered | n/a (January) |
| D4 | Demo auth mode | **Dev mode with Quick-Login presets kept on**, so roles can be switched live during the walkthrough | `Server/config.env` → `ALLOW_DEV_LOGIN` |
| D5 | Build order | **Departments before Attendance** — lower risk, usable sooner, exercises the new grants model on a smaller surface first | this document |

---

## 6. Documentation discipline (standing requirement)

Per your instruction, **every code and variable change gets logged** so you can find and
reverse it. The running ledger is **[CHANGE_LOG.md](CHANGE_LOG.md)**, one entry per change,
with: files + line refs, every variable/constant/field changed as `OLD → NEW`, why, how to
change it back, and the test covering it.

Rules:
- No change lands without a CHANGE_LOG entry.
- Anything you might reasonably want to tune (enums, mappings, thresholds, flags) goes in a
  **named constant in one place**, never inlined — and the entry says where that place is.
- Every behavioural change gets a test in `Server/tests/` where it is testable without a DB.

---

## 7. Open question for you

**Who is the demo audience, and what must they walk away believing?** The scope above
assumes *church leadership, who need to believe KP2 CRM is becoming Kairos and that their
teams can be trained on it*. If the audience is instead technical, or is being asked to
approve migration readiness, the cut changes — migration/import work would matter more
than the visual restyle.
