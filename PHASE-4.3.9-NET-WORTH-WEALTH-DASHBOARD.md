# Phase 4.3.9 – Net Worth & Wealth Dashboard

## What changed
- Added authenticated `GET /financial/net-worth` endpoint.
- Added Net Worth page in the application sidebar.
- Calculates tracked assets from active account ledger balances plus outstanding receivables (`OWED_TO_ME`).
- Calculates liabilities from outstanding `I_OWE` debts after recorded debt payments.
- Reports each currency independently; it does not invent or apply exchange rates.
- Shows account balances and outstanding debt/receivable details.

## Calculation
`Net Worth = Active Account Balances + Outstanding Receivables - Outstanding Debts You Owe`

## Scope and limitations
- Does not include unrecorded cash, property, vehicles, investments or other off-system assets.
- Does not convert currencies. TZS, USD, EUR and other currencies remain separate.
- Savings goals are not added as a separate asset because their balances are already represented in linked financial accounts; adding them again would double-count assets.
- Uses existing ledger and debt-payment records. No database schema change or migration is required.

## Install
1. Extract this ZIP into a new folder.
2. Copy the existing `.env` file into the extracted project.
3. Keep using the existing PostgreSQL database and Docker volume.
4. Run `docker compose up -d --build`.
5. Open **Net Worth** from the sidebar.

Do not run `docker compose down -v` and do not reset Prisma migrations or database volumes.
