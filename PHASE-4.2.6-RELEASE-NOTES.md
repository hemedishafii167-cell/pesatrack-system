# PesaTrack 2.0 — Phase 4.2.6
## Dashboard Redesign & Financial Overview

### Included
- Replaces hard-coded zero/empty dashboard values with live authenticated API data.
- Loads active financial accounts, recent transactions, and debt records.
- Shows account balances, income, expenses, and net cash flow grouped by currency. Different currencies are never added together.
- Adds period selector (last 7 days, this month, this year) for income/expense totals and category breakdown.
- Shows spending by category, recent transactions, outstanding debts grouped by currency, and account balances.
- Adds refresh and navigation shortcuts to transactions and debts.
- Keeps existing PesaTrack brand styling and responsive layout.

### API dependencies
Uses existing endpoints only:
- GET /financial/accounts
- GET /financial/transactions?limit=200
- GET /financial/debts

### Database
No schema changes or migrations.

### Install
1. Extract the ZIP into a new folder.
2. Copy your existing `.env` file into the extracted project.
3. Keep using the existing PostgreSQL Docker volume. Do not run `docker compose down -v` and do not reset Prisma migrations.
4. Run `docker compose up -d --build`.

### Validation note
ZIP archive integrity is checked. The frontend npm install/build could not be completed in this environment because dependency installation timed out. Please run the Docker build locally and share the build log if TypeScript reports an error.
