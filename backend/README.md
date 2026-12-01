# Spendtracker Backend REST API

Production-grade Express 5 + TypeScript + MongoDB backend service for financial expense tracking, budget management, analytics, insights, and report exports.

---

## 🚀 Key Features & Architecture
- **Layered Architecture:** Feature modules under `src/modules/{auth,users,categories,expenses,budgets,analytics,insights,reminders,rewards,export,contact}`.
- **Integer Financial Precision:** All monetary amounts are stored as integer minor units (paise/cents).
- **Security & Token Rotation:** JWT Access Tokens (15m) + HttpOnly Refresh Cookies with reuse detection and SHA-256 token hashing.
- **Brute Force Defense:** Account lockout after 5 consecutive failed login attempts (15-minute lock window).
- **Realtime WebSockets:** Socket.io user rooms for live transaction updates (`user:{userId}`).
- **Background Cron Jobs:** Automated bill reminder dispatches and daily save-streak calculations.
- **Data Export:** Instant CSV, XLSX Excel, and PDF financial statement generation.

---

## 🛠️ Environment Setup & Installation

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Copy environment file and configure parameters:
   ```bash
   cp .env.example .env
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start development server with live reload:
   ```bash
   npm run dev
   ```

5. Run typecheck & build:
   ```bash
   npm run typecheck
   npm run build
   ```

---

## 📡 API Health & Documentation
- **Liveness Health Check:** `GET http://localhost:5000/health`
- **Readiness DB Check:** `GET http://localhost:5000/ready`
- **Postman Collection:** Use `postman/collection.json` to import endpoints and environment configurations into Postman or Insomnia.
