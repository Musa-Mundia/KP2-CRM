# KP2 CRM

A church management system (CRM) for KP2, built to manage members, track attendance, handle communications, and provide role-based dashboards for church staff and leaders.

## Tech Stack

**Frontend**
- React 19 + Vite
- Tailwind CSS v4
- Recharts (attendance charts)

**Backend**
- Node.js + Express 5
- MongoDB + Mongoose
- dotenv for environment configuration

## Features

- **Member Management** — Add, edit, and view church members. Members are categorized as Serving or Congregation, and further grouped into Normal, University, Core Team, or Children. Mentor assignment is supported.
- **Attendance Tracking** — Record and view attendance per service/event. Includes attendance charts, statistics, and printable registers.
- **Departments** — View and manage church departments and their members.
- **New Believers** — Dedicated view for tracking and following up with new believers.
- **Messages** — Internal messaging system with unresolved message tracking.
- **Form Integrations** — Integration hooks for external form submissions.
- **Role-Based Access** — Different navigation and permissions based on user role (e.g., admin).
- **Login / Auth** — Login page with role selection. AWS Amplify/Cognito integration is scaffolded and ready to enable.

## Project Structure

See `schema.txt` for the full file structure.

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB instance (local or Atlas)

### Frontend

```bash
cd CRM
npm install
npm run dev
```

### Backend

```bash
cd CRM/Server
npm install
# Add your MongoDB URI and PORT to Server/config.env
npm run dev
```

The backend runs on `http://localhost:3000` by default. The frontend Vite dev server proxies API requests accordingly.

## Environment Variables

Create `Server/config.env` with the following:

```
MONGO_URI=your_mongodb_connection_string
PORT=3000
```

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| GET/POST | `/api/members` | List or create members |
| GET/PUT/DELETE | `/api/members/:id` | Get, update, or delete a member |
| GET/POST | `/api/attendance` | List or record attendance |
| GET/POST | `/api/registers` | List or create attendance registers |
| GET/POST | `/api/messages` | List or send messages |
| GET | `/api/health` | Server health check |

---

## AWS SNS Notification Integration

This project integrates AWS SNS for secure, scalable notifications:
- **Channels:** SMS and Email via AWS SNS

**Features:**
- Admins receive updates on all soul/member changes.
- Department leaders are notified of changes to their members.
- New believers and follow-up leads receive session updates, reminders, and status changes.
- Scheduled jobs send reminders every Monday and Friday at 9 a.m.

**Configuration:**
- Set your AWS credentials in `Server/config.env` or use IAM roles with Amplify:
  ```
  AWS_ACCESS_KEY_ID=your_access_key
  AWS_SECRET_ACCESS_KEY=your_secret_key
  AWS_REGION=your_region
  SNS_ADMIN_TOPIC_ARN=your_admin_topic_arn
  SNS_REMINDER_TOPIC_ARN=your_reminder_topic_arn
  # Add department topic ARNs as needed
  ```
- See `Server/services/notifications.ts` for integration details.

**Security:**
- No Axios or Axios-adjacent packages are used for notifications.
- All notifications are sent using the official AWS SDK.
- IAM roles and environment variables are used for secure credential management.

---
