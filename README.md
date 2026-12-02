## Live Demo
[Open Expense Tracker](https://expense-tracker-cifb.onrender.com)
# ExpenseTracker

A personal expense-tracking application to help users record spending, manage wallet funds, and track savings in one place.

> **Status:** In active development  
> **Project started:** September 2026

## Overview

ExpenseTracker helps users understand where their money goes by organizing transactions and presenting clear summaries of their spending, wallet balance, and savings progress.

The project is being developed as a web application, with mobile support through Capacitor.

## Features

- Record and manage expense and income transactions
- Organize transactions by category
- View spending summaries and financial insights
- Manage monthly wallet allowance and additional funds
- Track pocket money and extra money added to the wallet
- Set savings goals and monitor progress
- Review wallet balance and monthly spending
- Edit or delete transactions

*Feature availability may change as development continues.*

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, TypeScript |
| Mobile support | Capacitor |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB |

## Project Structure

```text
ExpenseTracker/
├── backend/       # API and server-side application
├── frontend/      # Web application
├── postman/       # API testing resources
├── .github/       # GitHub configuration
├── expense_prd.md # Product requirements
├── README.md
└── ...
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB access
- Git

### 1. Clone the repository

```bash
git clone https://github.com/afrah-s/ExpenseTracker.git
cd ExpenseTracker
```

### 2. Install dependencies

```bash
cd backend
npm install
```

```bash
cd ../frontend
npm install
```

### 3. Configure environment variables

Create the required local environment files based on the project’s configuration or example files.

Keep credentials, database connection strings, API keys, and tokens private. **Do not commit `.env` files or secrets to GitHub.**

### 4. Run the application

Use the development scripts defined in the backend and frontend `package.json` files. Start the backend and frontend in separate terminals.

Refer to the project configuration for the exact commands and required environment variables.

## Testing

Use the available test scripts in the backend and frontend packages. The `postman/` directory contains API testing resources.

Before submitting changes, verify the main flows, including creating, editing, and deleting transactions; wallet updates; savings goals; and monthly finalization.

## Development Notes

- This project is actively evolving; features and implementation details may change.
- Keep frontend and backend configuration aligned when changing API settings.
- Do not commit secrets, local environment files, dependency folders, or generated build output.
- Report bugs or unexpected behavior with steps to reproduce them.

## Roadmap

- Continue improving UI consistency and accessibility
- Refine responsive layouts for desktop and mobile
- Improve onboarding and transaction workflows
- Expand testing and validation of financial flows

## Author

**Afrah Saleem**

---

This project is a work in progress. Feedback and suggestions are welcome.
