# Phase 4.3.2 — Financial Health Scorecard

## Overview
Adds an indicative financial wellness scorecard to the Overview dashboard. The score is calculated for the selected chart currency and selected dashboard date period, while debt balances and account balances represent current outstanding/current values.

## Score components
- Cash flow (30 points): compares income and expenses in the selected period.
- Savings rate (25 points): net cash flow as a percentage of income in the selected period.
- Debt exposure (25 points): compares outstanding amounts owed by the user with current account balances plus those outstanding amounts.
- Savings goals (20 points): average completion percentage of goals in the selected currency. If no goals exist, the component is neutral (10/20), and the dashboard invites the user to create a goal.

## Important interpretation
This is an educational indicator, not a credit score or formal financial assessment. It uses up to the latest 200 transactions loaded by the dashboard, so older transactions may not be included. The score is not an investment recommendation. Currency values are never combined across currencies.

## Data and migration
- Reads existing `/financial/accounts`, `/financial/transactions?limit=200`, `/financial/debts`, and `/financial/savings-goals` endpoints.
- No database schema change and no Prisma migration.
- Existing `.env` and PostgreSQL volume remain unchanged.

## Installation
Extract the package, preserve the existing `.env`, use the existing PostgreSQL volume, then run:

```bash
docker compose up -d --build
```

Do not run `docker compose down -v`.


## Phase 4.3.2.1 refinement
See `PHASE-4.3.2.1-HEALTH-SCORE-REFINEMENT.md`.
