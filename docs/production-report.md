# KP2 CRM — Production Approval Report

**Church of KP2 Birmingham**
Prepared: 6 July 2026 · Author: Musa Mundia (developer) · Status: **For approval by church leadership**

---

## 1. Executive summary

Over the past year, a custom church-management system (the **KP2 CRM**) has been built specifically around how KP2 does ministry: tracking each new believer's journey from their first contact card through follow-up to full integration into church life. It also handles weekly attendance, member records, and team messaging. No commercial product on the market offers this soul-tracking model — it is the reason the system exists.

The system currently works well as a demonstration. **It is not yet safe to run as the church's live system**: a security review found that, in its present state, member information could be read or changed by anyone on the internet who knew where to look. None of these problems is unusual for a system moving from a student project to real use, and all of them are fixable. A 3–4-week hardening programme (summarised in Section 4, detailed technically in Appendix A) closes every identified gap **before** the congregation's real data is managed in the system at scale.

**Leadership is asked to approve four things** (full checklist in Section 11):

1. The launch plan and timeline — go-live target **week commencing 10 August 2026** (or mid-September on the part-time track).
2. A running budget of approximately **£15–20 per month**.
3. The church's **data-protection responsibilities** under UK GDPR (Section 8).
4. The **rollout and training plan**, including naming two co-administrators.

---

## 2. What the CRM does for KP2

In plain terms, the system gives the church five capabilities:

- **Pastoral care tracking (the heart of the system).** Every new believer or contact is tracked on a journey — from the moment they fill in a connect card, through assignment to a mentor in New Believers or Follow-Up, to becoming settled in the church. Leaders can see at a glance who is at which step, who has been contacted, and who is waiting. This is the feature no off-the-shelf product offers.
- **Weekly attendance, without paper.** Registers are taken digitally for each service. If someone is absent for two weeks running, the right leader is alerted automatically — nobody slips through the cracks unnoticed.
- **One member record, eight levels of access.** Everyone from the system administrator to a follow-up team member sees exactly what their role needs and nothing more. A follow-up team member sees only their department's souls; a department leader sees their department; senior leadership sees everything.
- **Connect cards that file themselves.** When a visitor fills in a Google Form, their details arrive in the system automatically, placed under the right department, with a welcome notification generated — no retyping.
- **Team messaging in one place.** Alerts, direct messages between leaders and team members, and attendance notices live inside the system rather than scattered across WhatsApp threads.

---

## 3. Why not simply buy an existing product?

Two credible alternatives were assessed:

| Product | Cost | What it lacks for KP2 |
|---|---|---|
| Planning Center (US) | Core member database free; each additional module $15–239/month | No soul-tracking / new-believer journey model; costs grow per module |
| ChurchSuite (UK) | Priced per module, per month; UK/GDPR-native | Same gap — attendance and rotas, but not KP2's people-flow model |

Both are good products, and the plan deliberately borrows their best ideas as future improvements (member self-service, children's check-in, giving links — see Section 9). But neither can track a soul's journey the way KP2's ministry model requires. Running our own system costs **£15–20 per month**; a comparable spread of paid modules on the commercial products would cost roughly **£50–150 per month**.

---

## 4. What must happen before launch

The pre-launch work is organised into five plain-language workstreams. (The engineering detail — nine phases with verification steps — is summarised in Appendix A.)

**Secure it (immediate, ~1 day).** The security review found that the system's "back door" for developer testing was left open on the live server, and that several passwords and keys were accidentally published in the project's code history. On day one, every credential is replaced, the published copies are scrubbed, and the testing back door is switched off in production.

**Real sign-in (~1 week).** Today the login screen accepts any password. This is replaced with proper accounts managed through AWS Cognito (Amazon's login service): administrators invite each user by email, the user sets their own password, and their role and department are fixed by the administrator — not chosen at the login screen. Nobody can register themselves.

**Lock every door, not just the front one (~1 week).** Currently, the sign-in screen is the only barrier — the system's internal data connections do not themselves check who is asking. This workstream makes every single data operation verify the requester's identity and role, so that even a technically sophisticated outsider gets nothing, and a team member cannot exceed their role.

**Make it robust (~1 week).** Automatic nightly backups (with a tested restore), monitoring that alerts the developer if the system goes down, clear error messages instead of silent failures, and protection against malformed or malicious input.

**Prepare the people (alongside the above).** GDPR paperwork (Section 8), a safe **training copy** of the system where every role can be explored with fictional data, a written administrator's guide, and a tiered rollout: co-administrators first, then department leaders in a hands-on session, then team members.

**One hard rule throughout: no real user accounts are created until the "lock every door" workstream has passed its independent verification.**

---

## 5. Timeline

Two tracks are offered depending on the developer's availability. Both follow the same sequence and the same safety gates.

### Track A — focused (near full-time)

| Dates (2026) | Work | Gate that must pass |
|---|---|---|
| 6–7 July | Emergency security fixes | Independent check from outside the church network confirms the open access is shut |
| 8–14 July | Real sign-in (invited accounts) | A full invite → set password → correct dashboard round-trip works |
| 15–21 July | Access control on every data operation | An outsider gets "not authorised"; each role is limited to its permissions |
| 22–25 July | Robustness + Google Forms bridge | A live form submission arrives, filed correctly |
| 27 July – 2 August | Backups, monitoring, quality checks, GDPR docs | A backup is restored successfully in a drill |
| w/c 3 August | Buffer week + co-administrator onboarding | Co-admins operating confidently |
| **w/c 10 August** | **Go-live** | — |
| Mid–late August | Leader training (on the training copy), then team members | Full rollout by ~31 August 2026 |

### Track B — evenings and weekends

Same sequence at roughly half pace: go-live **mid-to-late September 2026**, full rollout by **mid-October 2026**.

---

## 6. Costs

| Item | Cost |
|---|---|
| Server hosting (AWS EC2) | ~£7 / month |
| Database with daily backups (MongoDB Atlas Flex) | ~£7 / month |
| Website hosting (AWS Amplify) | £0–3 / month |
| Login service (AWS Cognito) | Free at our size |
| Text messages (Twilio, if used) | ~4p per SMS, pay-as-you-go |
| Domain name (kp2-crm.uk) | ~£10 / year |
| **Total running cost** | **≈ £15–20 / month** |
| ICO registration (if required — Section 8) | ~£52 / year |

One-off cost: the developer's time per the timeline above. For comparison, commercial products with equivalent coverage cost £50–150 per month — over three years, running our own system saves roughly **£1,300–£4,700**.

---

## 7. Risks and safeguards

| Risk | Likelihood after this plan | Safeguards |
|---|---|---|
| Data breach (member details exposed) | Low — this plan exists precisely to close the known gaps | All credentials replaced; every data operation identity-checked; security headers and rate limiting; independent verification before go-live. Residual risk is stated honestly: no internet system is risk-free, which is why backups, monitoring and the GDPR duties below matter. |
| Key-person dependency (one developer) | Medium — the honest biggest risk | Written administrator's guide and deployment guide; two trained co-administrators; a "champion" per department as first-line help; all code and documentation in version control |
| Poor adoption (people don't use it) | Low–medium | Training copy of the system for risk-free practice; tiered rollout; team members' version is deliberately simple (a 10-minute walkthrough) |
| Data loss | Low | Daily automatic backups with a tested restore drill before go-live and quarterly thereafter |
| Cost creep | Low | Architecture is capped at small-church scale; costs reviewed at each growth step |

---

## 8. Data-protection duties (what leadership must own)

The system stores members' personal details, and membership of a church reveals religious affiliation — which UK GDPR treats as **special category data** deserving extra care. The lawful basis is well established for religious not-for-profits managing their own members and regular contacts, but the following actions belong to leadership, not the developer:

1. **Adopt the privacy notice.** A plain-English page stating what is stored, why, who can see it, and how long it is kept. It will be linked from the system and available to any member on request.
2. **Complete the ICO registration self-assessment.** Religious bodies are often exempt from registering with the Information Commissioner's Office, but the assessment must be done honestly — particularly because the system holds details of *visitors* (connect cards), not only members. If registration is required it costs ~£52/year and takes 15 minutes online.
3. **Name a data-protection contact.** One named leader who owns requests such as "please send me everything you hold about me" or "please delete my details." The system already supports both; a written 5-step process (with the statutory 30-day clock) will be provided.
4. **Approve the retention policy.** Proposal: members marked inactive with no attendance for 24 months are reviewed annually and deleted.
5. **Acknowledge the service providers.** Data is processed by AWS (servers), MongoDB Atlas (database) and Twilio (text messages, US-based) under their standard data-processing agreements. Server regions will be confirmed as UK/EU during the hardening work.

---

## 9. Outlook — the next six months to three years

### By January 2027 (6 months)

Stable, secure operation across all eight roles. First quarterly access review completed (checking every account still belongs to an active team member). Backup restore drill repeated. GDPR paperwork in force. Baseline measurements collected: what share of attendance is recorded digitally, and how quickly new believers receive their first follow-up contact.

### By July 2027 (12 months)

Quality-of-life improvements chosen by what the first six months teach us, likely including:

- **Member self-service** — members view and correct their own contact details (also a GDPR win).
- **An administrator page for managing accounts** — so co-admins never need to touch technical tools.
- **Reports for leadership** — attendance trends, department health, and soul-journey statistics exportable at the click of a button.
- **Email notifications** alongside in-app and SMS.

A **12-month review** (around July 2027) formally decides whether to pursue any of the "beyond Birmingham" options below.

### By mid-2029 (3 years)

The CRM becomes an institutional asset: three years of attendance and discipleship-journey data showing which follow-up practices actually keep people connected — evidence to shape pastoral strategy, not just record it. Candidate additions, borrowed deliberately from the commercial products: children's check-in for safeguarding, giving links (using established payment providers — we would not build payment handling ourselves), and event sign-ups. Cumulative saving versus commercial alternatives: roughly £1,300–£4,700.

### Beyond Birmingham — suggestions only, not part of this approval

The plan is for KP2 Birmingham. For the record, three futures are technically open, with a natural decision point at the 12-month review:

- **Other KP2 branches.** Feasible with a "multi-tenancy" upgrade so each branch sees only its own data. The most natural next step if the Birmingham rollout succeeds.
- **Open-sourcing the soul-tracking model** for other churches to use freely — reputational value, community contributions, no support burden we don't choose.
- **A commercial service.** Noted honestly as the hardest path: the market is crowded and paid products demand support and guarantees. The soul-tracking niche, however, is genuinely unserved.

None of these requires a decision today, and nothing in the current plan closes any of them off.

---

## 10. Success measures

| Measure | Target |
|---|---|
| Security incidents | Zero |
| System availability | ≥ 99.5% |
| Weekly attendance recorded digitally | ≥ 90% by October 2026 |
| New connect-card contacts assigned to a mentor | Within 7 days, every time |
| All 8 roles in active weekly use | By end of 2026 |
| Quarterly access reviews | Held every quarter, 10 minutes each |

---

## 11. Approval requested

Leadership is asked to sign off on:

- [ ] The launch plan and timeline (Track A or Track B — please indicate which)
- [ ] Running budget of ~£20/month, plus ~£52/year ICO registration if the assessment requires it
- [ ] The data-protection responsibilities in Section 8, including naming a data-protection contact
- [ ] The rollout and training plan, including naming two co-administrators
- [ ] The retention-policy proposal (24-month inactive review)

**Approved by:** ______________________ **Role:** ______________ **Date:** ____________

**Approved by:** ______________________ **Role:** ______________ **Date:** ____________

---

## Appendix A — Technical programme summary

For reference; the full engineering guide with verification steps is maintained alongside the code.

- **Phase 0 — Emergency security (~1 day).** Rotate every leaked credential (database, login service, SMS service); scrub the published secrets from the code history; disable the developer test-login on the live server; delete dead code containing secret copies.
- **Phase 1 — Real authentication (~2–4 days).** Finish the AWS Cognito integration: cryptographically verify login tokens; map Cognito groups to the 8 app roles; admin-invited accounts only, with no self-registration; make Cognito the only production login path.
- **Phase 2 — API authorisation (~3–5 days, the largest task).** Every data endpoint verifies the caller's session and role on the server; the caller's identity is derived server-side (never trusted from the request); department-level scoping for soul-tracking roles; the web app handles expired sessions gracefully.
- **Phase 3 — Server hardening (~1–2 days).** Security headers, rate limiting, strict input validation on all create/update operations, safer error handling, database connection resilience, and a fix for a known notification bug.
- **Phase 4 — Google Forms bridge (~1–2 days).** A small Google Apps Script (template kept in the project) forwards each form submission to the system with a shared secret; step-by-step setup instructions built into the admin screen; duplicate-submission protection.
- **Phase 5 — Reliability (~2–3 days).** Remove all "silent failure" behaviour (an error is always shown, never faked over); move the personal soul-tracker data from browser storage to the server; daily backups with a restore drill; committed deployment configuration; uptime monitoring.
- **Phase 6 — Quality gates (~1–2 days, then ongoing).** Automated tests covering the security rules (an outsider gets 401, an under-privileged role gets 403, the form intake works); tests run automatically on every change; the main branch protected so failing tests block release.
- **Phase 7 — UK GDPR (parallel, mostly paperwork).** ICO self-assessment, privacy notice, data-subject request process, subprocessor list, region checks, retention policy.
- **Phase 8 — Onboarding (parallel).** Training copy of the system with fictional data; administrator's guide; tiered rollout (co-admins → leaders → team members); champions per department; quarterly access reviews.

## Appendix B — Glossary

- **CRM** — "Customer Relationship Management"; here, the church's member-care and ministry-tracking system.
- **AWS (Amazon Web Services)** — the cloud provider hosting the system's server and website.
- **Cognito** — AWS's login/account service: handles passwords, invitations and sign-in securely so we never store passwords ourselves.
- **API** — the system's internal data connections between the web app and the database server.
- **MongoDB Atlas** — the managed database service holding the member records.
- **Twilio** — the service used to send text messages.
- **UK GDPR / ICO** — the UK's data-protection law and its regulator (Information Commissioner's Office).
- **Special category data** — kinds of personal data the law treats as extra-sensitive; religious affiliation is one.
- **Training copy (staging)** — a separate installation with fictional data where users can practise safely.
- **Multi-tenancy** — one system serving several organisations while keeping each one's data invisible to the others.
