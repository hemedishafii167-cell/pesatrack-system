# Phase 4.4.2 – Transactions Debt Management

## Changes
- Replaced the placeholder in Transactions > Debts with an inline debt-entry form.
- Reuses the existing authenticated `POST /financial/debts` workflow and existing account/currency validation.
- Displays existing debts in the same tab, separated into `I owe` and `Owed to me` groups.
- Adds inline payment recording using the existing `POST /financial/debts/:id/payments` endpoint.
- Displays outstanding, total and paid amounts, plus payment history where available.
- Refresh reloads accounts, transactions, categories and debts from the existing APIs.

## Data and safety
- No database schema changes or migrations.
- No new endpoints.
- Existing debt management page remains unchanged.
- Existing debt creation/payment services remain the source of truth, avoiding duplicate debt records.
- Preserve `.env` and PostgreSQL volumes.

## Build verification
The frontend build could not be completed in this environment because dependencies were not present and `npm install` timed out. Run `docker compose up -d --build` locally and share any build output if it fails.
