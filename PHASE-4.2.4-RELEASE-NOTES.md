# PesaTrack 2.0 – Phase 4.2.4: Professional Account Statement Generator

## What's new
- Added an **Account Statement** tab under Reports.
- Select an account to generate a statement for the selected global date range.
- Statement header includes account name, account type, currency, statement date and period.
- Summary includes opening balance, total credits, total debits, closing balance and transaction count.
- Transaction ledger includes date, description, category, credit, debit and running balance.
- Added print / Save as PDF support and CSV export for the selected statement.
- Reuses the existing account reconciliation entries endpoint; no database migration is required.

## Data handling
- Ledger amounts are signed: positive amounts are credits and negative amounts are debits.
- Opening balance is displayed as the starting balance and is not duplicated as a transaction row.
- Transactions without a category show a dash in the statement; no category is inferred.
- Currency remains account-specific; balances are not combined across currencies.

## Installation
1. Extract this package into a new folder.
2. Copy your existing `.env` file into the new project folder.
3. Keep using your existing PostgreSQL Docker volume. Do not remove volumes.
4. Run `docker compose up -d --build`.

No Prisma migration is required for this phase.
