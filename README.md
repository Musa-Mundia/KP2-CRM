# KP2 CRM

A church management system for KP2, built to manage members, track attendance, handle internal communications, run a people-flow pipeline for new believers and follow-up, and provide role-based dashboards for church staff and leaders.

---

## Tech Stack

**Frontend**
- React 19 + Vite 8
- React Router v7 (URL-based navigation, layout routes)
- Tailwind CSS v4
- Recharts (attendance trend charts)

**Backend**
- Node.js + Express 5
- MongoDB Atlas + Mongoose
- node-cron (scheduled background jobs)
- Custom HTTP-only cookie sessions (no express-session)

---

## Roles

| Role | Label | Access |
|---|---|---|
| `system_admin` | System Admin | Full system + all data |
| `org_head` | Org Head | Full data, no system config |
| `leader` | Leader | My Department + Personal Soul Tracker + Messages + Concerns |
| `nb_leader` | NB Leader | My Souls (NB) + Congregation + Messages + Concerns |
| `followup_leader` | Follow-Up Leader | My Souls (FU) + Congregation + Messages + Concerns |
| `nb_member` | NB Member | My Souls (NB, read-only) + Messages + Concerns |
| `followup_member` | Follow-Up Member | My Souls (FU, read-only) + Messages + Concerns |
| `admin_dept` | Admin Dept | Dashboard + Attendance + Form Integrations + Congregation + Messages + Concerns |

---

## Features

- **Member Management** — Add, edit, and view church members. Members are categorised as Serving or Congregation, and further grouped by category: Normal, University, Core Team, or Children. Includes per-member notes and audit logging.
- **Attendance Tracking** — Record attendance per service day (Wednesday / Sunday). Includes a 6-week heat-map overview, attendance statistics, absent-streak detection, and printable registers.
- **Department Management** — View departments, their lead/sublead assignments, and all members within each department.
- **People Flow (New Believers & Follow-Up)** — Full pipeline for soul intake: assign mentors, track journey steps (Mentor Assignment → First–Fourth Class → Completed), log soul status (Receptive / Unreceptive / Established), record updates, and auto-transfer unreceptive souls between NB and FU after 3 weeks.
- **Personal Soul Tracker** — localStorage-backed tracker for `leader` role to manage personal evangelism contacts independently of the main pipeline.
- **Messages & Alerts** — Internal messaging system with attendance-alert auto-generation, direct messages between platform users, and unresolved-message tracking.
- **Concerns** — Raise and manage safeguarding or operational concerns with severity levels, confidentiality flags, and escalation tracking.
- **Form Integrations** — Webhook endpoints and a UI for mapping external form submissions (e.g. Google Forms) into the member pipeline.
- **System Logs** — Audit log of all member and soul changes, visible to system admins and org heads.
- **Notification Preferences** — Per-user toggles for SMS and email alerts (currently stubbed — no real sends).
- **Role-Based Access** — Navigation items, permissions, and data scope are all gated by role via `ROLE_NAV_ITEMS` and `ROLE_PERMISSIONS` in `src/data/roles.js`.

---

## Auth & Sessions

Authentication uses **AWS Cognito OAuth2 + PKCE** (scaffolded, ready to connect). In development, quick-login test presets bypass Cognito:

- Clicking a test-preset button calls `POST /api/auth/dev-login`, which creates a real **MongoDB Session** document and sets an HTTP-only `__session` cookie (7-day TTL).
- On every page load, `GET /api/auth/me` reads the cookie, looks up the session in MongoDB, and restores the user — so sessions survive refreshes and browser restarts.
- Logout calls `POST /api/auth/logout`, deletes the session from MongoDB, and clears the cookie.

**Test accounts (Login page → Quick Login section):**

| Button | Name | Role | Department |
|---|---|---|---|
| System Admin | Admin | system_admin | — |
| Org Head | Pastor James | org_head | — |
| Admin Dept | Priya Patel | admin_dept | — |
| Leader (Media) | Marvin McKinney | leader | Media |
| Leader (Music) | Jane Cooper | leader | Music Ministry |
| NB Leader | Sarah Thompson | nb_leader | New Believers |
| NB Member | Samuel Adams | nb_member | New Believers |
| Follow-Up Leader | Rebecca Phillips | followup_leader | Follow Up |
| Follow-Up Member | Emmanuel Grant | followup_member | Follow Up |

---

## Notifications

All outbound SMS and email sends are **currently suppressed**. `Server/services/notifications.js` exports the full notification API (`sendSMS`, `sendEmail`, `sendNotification`, and all domain helpers), but the transport functions log to the console and return `{ suppressed: true }` without making any network calls.

To enable real sends when production credentials are ready, replace the stub bodies in `sendSMS` and `sendEmail` with the AWS SDK calls (SNS for SMS, SES for email) and restore the client initialisation block.

---

## Background Jobs

Scheduled via `node-cron` in `Server/jobs/scheduler.js`:

| Job | Schedule | Purpose |
|---|---|---|
| `updateReminders` | Mon & Fri 09:00 | Reminds mentors to log a soul update if none in the past week |
| `inactivityCheck` | Mon 08:00 | Alerts dept leaders when souls are absent 3+ weeks |
| `soulPriorityCheck` | Daily 08:30 | Flags souls that are both absent and unresponsive |
| `autoTransfer` | Mon 07:00 | Auto-transfers unreceptive souls between NB ↔ FU after 3 weeks |

All jobs call `sendNotification` — which is currently stubbed, so no real alerts fire.

---

## Seed Data

```bash
cd Server
node seed.js
```

Seeds MongoDB with:
- **248 members** across 16 departments + general congregation
  - 170 normal · 42 university · 18 core team · 18 children
  - 223 active · 25 inactive (~10%)
  - `platformRole` set on all 9 test-account members
  - NB/FU congregation members include `soulStatus`, `journeyStep`, and `assignedMentor`
- **16 department-role assignments** (lead + sublead per department)
- **3,968 attendance records** (8 weeks × 2 service days × 248 members) at **~63% overall attendance rate**
  - Active members attend ~69.5% per service
  - Inactive members attend ~5% per service

Re-running the seed clears all existing Members, DepartmentRoles, and Attendance records before re-inserting.

---

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB Atlas cluster (or local MongoDB)

### Frontend

```bash
cd CRM
npm install
npm run dev
```

Vite dev server runs on `http://localhost:5173` by default.

### Backend

```bash
cd CRM/Server
npm install
npm run dev   # or: node index.js
```

The API server runs on `http://localhost:3000` by default.

---

## Environment Variables

Create `Server/config.env`:

```env
# Required
MONGO_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/crm
PORT=3000

# Optional — defaults shown
FRONTEND_URL=http://localhost:5173
SESSION_SECRET=change-me-in-production

# AWS Cognito (required for production login)
COGNITO_DOMAIN=https://<your-domain>.auth.<region>.amazoncognito.com
COGNITO_CLIENT_ID=your_client_id
COGNITO_CLIENT_SECRET=your_client_secret
AUTH_REDIRECT_URI=http://localhost:3000/api/auth/callback

# AWS (required when notifications are re-enabled)
AWS_REGION=eu-west-2
SES_SENDER_EMAIL=noreply@yourdomain.org
ADMIN_NOTIFY_EMAIL=admin@yourdomain.org
```

---

## API Reference

### Members
| Method | Route | Description |
|---|---|---|
| GET | `/api/members` | List all members |
| POST | `/api/members` | Create a member |
| GET | `/api/members/:id` | Get a single member |
| PUT | `/api/members/:id` | Update a member (diff-audited) |
| DELETE | `/api/members/:id` | Delete a member |
| GET | `/api/members/:id/notes` | Get member notes |
| POST | `/api/members/:id/notes` | Add a member note |
| GET/PATCH | `/api/members/prefs` | Get / update notification preferences |

### Attendance
| Method | Route | Description |
|---|---|---|
| GET | `/api/attendance` | List records (filter by `weekOf`, `memberId`) |
| POST | `/api/attendance` | Upsert a record |
| POST | `/api/attendance/toggle` | Toggle present flag |
| GET | `/api/attendance/member/:memberId` | Member's full history |

### Registers
| Method | Route | Description |
|---|---|---|
| GET | `/api/registers` | List all registers (populated) |
| POST | `/api/registers` | Create a register |
| GET/PUT/DELETE | `/api/registers/:id` | Get, update, or delete |
| POST | `/api/registers/:id/members` | Add member to register |
| DELETE | `/api/registers/:id/members/:memberId` | Remove member from register |

### Souls (People Flow)
| Method | Route | Description |
|---|---|---|
| GET | `/api/souls` | List souls (filterable by dept, mentor, status) |
| POST | `/api/souls` | Create a soul record |
| GET/PUT | `/api/souls/:id` | Get or update a soul |
| GET | `/api/souls/:id/updates` | Soul update history |
| POST | `/api/souls/:id/updates` | Log a soul update |

### Messages
| Method | Route | Description |
|---|---|---|
| GET | `/api/messages` | List messages |
| POST | `/api/messages` | Send a message |
| PUT | `/api/messages/:id` | Update (e.g. resolve) |
| DELETE | `/api/messages/:id` | Delete |

### Concerns
| Method | Route | Description |
|---|---|---|
| GET | `/api/concerns` | List concerns (role-scoped) |
| POST | `/api/concerns` | Raise a concern |
| GET/PUT | `/api/concerns/:id` | Get or update a concern |
| DELETE | `/api/concerns/:id` | Delete a concern |

### Department Roles
| Method | Route | Description |
|---|---|---|
| GET | `/api/department-roles` | All dept lead/sublead assignments |
| PUT | `/api/department-roles/:dept` | Update lead/sublead for a department |

### Auth
| Method | Route | Description |
|---|---|---|
| GET | `/api/auth/login` | Initiate Cognito OAuth2 + PKCE flow |
| GET | `/api/auth/callback` | Cognito redirect handler |
| POST | `/api/auth/dev-login` | Create a session for test accounts |
| GET | `/api/auth/me` | Return current user from session cookie |
| POST | `/api/auth/logout` | Destroy session and clear cookie |

### Other
| Method | Route | Description |
|---|---|---|
| GET | `/api/health` | Server health check |
| GET/POST | `/api/form-integrations` | Form integration config |
| POST | `/api/webhooks/form` | Incoming form submission webhook |
| GET | `/api/sessions` | (Internal) active session list |

---

## Project Structure

See `schema.txt` for the full annotated file tree.
