---
name: expense-tracker-postman
description: >-
  Workflow and automation guide for creating, updating, and organizing Postman API collections 
  for the Expense Tracker project using the postman-mcp-server.
---

# Expense Tracker Postman Collection Skill

Use this skill when managing, generating, or updating Postman API collections, folders, and request payloads for the **Expense Tracker** project via `postman-mcp-server`.

---

## 🛠️ Postman Workspace & Server Configuration

- **Workspace Name:** `Expense Tracker`
- **Workspace ID:** `4f34cb38-abfe-42a0-b2a7-80ea50e981e5`
- **Base API URL:** `http://localhost:5000/api/v1`

---

## 📋 Pre-defined Collection Schemas & Endpoints

When executing or updating collections, follow this structured format:

### 1. Auth & User Profile
- `POST /api/v1/auth/register` — Register a new account
- `POST /api/v1/auth/login` — Authenticate user & retrieve access token
- `GET /api/v1/users/me` — Fetch logged-in user profile
- `PATCH /api/v1/users/me` — Update user profile settings

### 2. Category Tree & Inventory
- `GET /api/v1/categories` — List all user & preset categories
- `POST /api/v1/categories` — Create category (`name`, `icon`, `color`, `type`)
- `PATCH /api/v1/categories/:id` — Update category fields
- `DELETE /api/v1/categories/:id` — Soft delete category

### 3. Expenses Management
- `GET /api/v1/expenses?page=1&limit=20` — Paginated expense list
- `POST /api/v1/expenses` — Create expense entry (`categoryId`, `amount`, `currency`, `description`, `paymentMethod`)
- `PATCH /api/v1/expenses/:id` — Update expense entry
- `DELETE /api/v1/expenses/:id` — Delete expense entry

### 4. Budgets & Planning
- `GET /api/v1/budgets` — Fetch active budget limits
- `POST /api/v1/budgets` — Create budget limit (`categoryId`, `amount`, `period`, `startDate`, `endDate`)
- `PATCH /api/v1/budgets/:id` — Update budget limit
- `DELETE /api/v1/budgets/:id` — Remove budget limit

### 5. Analytics & Insights
- `GET /api/v1/analytics/summary` — Financial summary
- `GET /api/v1/analytics/trends` — Spending trends over time
- `GET /api/v1/analytics/prediction` — Predictive spending insights
- `GET /api/v1/insights` — Smart recommendations

### 6. Reminders & Rewards
- `GET /api/v1/reminders` — Fetch upcoming bill & nudge reminders
- `POST /api/v1/reminders` — Add reminder (`title`, `dueDate`, `amount`, `type`, `recurrence`)
- `GET /api/v1/rewards/streak` — Check current logging streak & gamification points

### 7. System Health & Export
- `GET /api/v1/export` — Export financial history
- `GET /health` — Application health check
- `GET /ready` — MongoDB readiness check

---

## ⚡ How to Execute / Update Collections via MCP

To update or re-generate the collection in Postman:

1. Use `call_mcp_tool` with `ServerName: "postman-mcp-server"`.
2. Call `getWorkspaces` or use Workspace ID `4f34cb38-abfe-42a0-b2a7-80ea50e981e5`.
3. Call `createCollection` passing the updated Postman Collection v2.1.0 JSON object under `collection` and setting `workspace: "4f34cb38-abfe-42a0-b2a7-80ea50e981e5"`.
4. Verify using `getCollections`.

---

## 🔍 Validation Checklist
- Ensure `Content-Type: application/json` header is set for all `POST` and `PATCH` requests.
- Ensure proper URL schema is formatted with protocol (`http`), host (`localhost`), port (`5000`), and path components.
