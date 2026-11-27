# Phase 4.3.9.4 — Advanced Cash Flow Classification

## Changes
- Added nullable `cashFlowClassification` to posted financial transactions: OPERATING, INVESTING, FINANCING, NON_CASH, EXCLUDED.
- Added additive PostgreSQL migration `20261126120000_cash_flow_classification`; existing rows remain NULL and are not rewritten.
- Added authenticated endpoint `PATCH /financial/transactions/:id/cash-flow-classification`.
- Transaction listing now includes linked debt-payment and originated-debt direction so loan movements can be classified.
- Cash Flow report separates investing, financing, unclassified and remaining adjustments; supports manual classification of adjustment and debt-linked transactions.
- Loan given / loan collected and debt payment / debt collection infer investing or financing based on the linked debt direction. Transfers remain excluded from net cash flow.
- CSV export includes the expanded sections.

## Classification rules
- Ordinary INCOME and EXPENSE transactions default to operating.
- A loan given (debt direction `OWED_TO_ME`) defaults to investing outflow.
- A loan received (debt direction `I_OWE`) defaults to financing inflow.
- Collection of a loan given defaults to investing inflow.
- Repayment of a loan owed defaults to financing outflow.
- Unlinked ADJUSTMENT entries remain unclassified until reviewed.
- NON_CASH and EXCLUDED classifications are omitted from cash movement totals.
- Users can override classifications on eligible adjustment/debt-linked transactions in Reports > Cash Flow.

## Data safety
- Migration is additive and nullable; no existing transaction, account, debt, ledger, or balance rows are deleted or altered.
- No `.env` changes and no Docker volume reset.
- Existing PostgreSQL volume must be retained.

## Installation
1. Extract into a new folder and copy the current `.env`.
2. Keep the existing PostgreSQL Docker volume.
3. Run `docker compose up -d --build`.
4. Apply the additive migration: `docker compose exec backend npx prisma migrate deploy`.
5. Reload Reports > Cash Flow.

## Verification status
ZIP structure and migration SQL were checked. Full Docker build and runtime tests were not run in this environment because frontend/backend dependencies are not installed here. Verify on the user's Mac and share build/runtime logs if any issue appears.
