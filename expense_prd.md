# Product Requirement Document (PRD): Spendtracker Backend API

## 1. Overview
Spendtracker is a student-focused financial management API designed to help college students track daily expenses, manage monthly and semester budgets, analyze spending trends, receive predictive expense warnings, and build positive financial habits through daily save streak rewards.

---

## 2. Core Tech Stack
- **Runtime:** Node.js (Active LTS >= 22)
- **Framework:** Express 5
- **Language:** TypeScript (Strict mode enabled)
- **Database:** MongoDB (via Mongoose 9)
- **Validation:** Zod schemas
- **Authentication:** JWT Access Tokens (15m expiration) + HttpOnly Refresh Tokens (7d expiration with token rotation and reuse detection)
- **Realtime:** Socket.io (user rooms `user:{userId}`)
- **Background Jobs:** node-cron (reminders & daily save streak calculation)
- **Notifications:** Nodemailer (SMTP email transport)
- **Exports:** CSV (csv-stringify), XLSX (exceljs), PDF (pdfkit)
- **Monitoring & Security:** Helmet, CORS, Express Rate Limit, Cookie Parser, Winston, Sentry Node SDK

---

## 3. Key Design Principles & Data Integrity Rules
1. **Integer Money Units:** All monetary values are represented as positive integers in minor units (e.g. INR paise / cents). Floating-point currency values are strictly prohibited.
2. **Soft Deletes:** User records retain data with `isDeleted: true` and `deletedAt: Date`. Database queries default to filtering `{ isDeleted: false }`.
3. **Data Ownership & Isolation:** All domain entities are bound to `userId`. Accessing another user's document returns `404 Not Found` (never 403) to prevent resource ID enumeration.
4. **Security Controls:**
   - Account lockout after 5 consecutive failed login attempts (15-minute lock period).
   - Cryptographically secure single-use tokens (`crypto.randomBytes(32)`) for email verification and password reset.
   - Standardized API Envelope: `{ success: true, data }` or `{ success: false, error: { code, message, details } }`.

---

## 4. Domain Data Models
- **User:** Name, unique lowercase email, password hash, email verification status, token hashes, failed login counters, lock expiration, current save streak.
- **Category:** Name, icon, color, type (`expense` | `income`), `isCollegePreset` flag (Tuition, Hostel/Rent, Food & Mess, Subscriptions, Transport, Books/Supplies, Entertainment).
- **Expense:** Amount in integer minor units, category reference, date, payment method, description, user reference.
- **Budget:** Category reference (or null for overall budget), target amount, period (`monthly` | `semester`), date range.
- **Reminder:** Title, due date, amount, type (`bill` | `custom` | `log_nudge`), recurrence, notification channel, sent status.
- **Insight & Reward Event:** Financial alerts, category WoW variance tracking, daily save streak records.

---

## 5. API Endpoints

### Auth (`/api/v1/auth`)
- `POST /signup` - Register user, seed college category presets, send verification email
- `POST /verify-email` - Validate email token
- `POST /resend-verification` - Send fresh verification link
- `POST /login` - Password verification, issue access token & refresh cookie
- `POST /refresh` - Rotate refresh token & issue new access token
- `POST /logout` - Invalidate refresh token & clear cookies
- `POST /forgot-password` - Request reset token email
- `POST /reset-password` - Reset password using valid token

### Users (`/api/v1/users`)
- `GET /me` - Fetch profile
- `PATCH /me` - Update profile
- `DELETE /me` - Soft-delete account
- `GET /me/export` - GDPR data dump (JSON format)

### Categories & Expenses (`/api/v1/categories`, `/api/v1/expenses`)
- `GET /categories`, `POST /categories`, `PATCH /categories/:id`, `DELETE /categories/:id`
- `GET /expenses` (with filtering & pagination), `POST /expenses`, `PATCH /expenses/:id`, `DELETE /expenses/:id`

### Budgets & Analytics (`/api/v1/budgets`, `/api/v1/analytics`)
- `GET /budgets`, `POST /budgets`, `PATCH /budgets/:id`, `DELETE /budgets/:id`
- `GET /analytics/summary` - Totals, net savings, budget utilization
- `GET /analytics/trends` - Daily/Monthly expense breakdown
- `GET /analytics/prediction` - Run-rate monthly spend forecast

### Insights, Reminders, Rewards, Export & Contact
- `GET /insights` - Rule-based expense warnings & insights
- `GET /reminders`, `POST /reminders`, `DELETE /reminders/:id`
- `GET /rewards/streak` - Streak counter & habit status
- `GET /export` - Generate CSV, XLSX, or PDF report
- `POST /contact` - Submit support inquiry
- `GET /health`, `GET /ready` - Server health endpoints
