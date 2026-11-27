# PesaTrack 2.0 — Phase 4.3.9.2: Balance Sheet Report

## Included
- Adds a Balance Sheet report in the Reports module.
- Supports an **As at** date and calculates account balances from posted ledger entries through the end of that date.
- Calculates outstanding receivables and payables using debt records and repayments made on or before the selected date.
- Displays assets, liabilities and equity/net worth by currency. Different currencies are never added together or converted.
- Exports the Balance Sheet to CSV/Excel.
- Adds the official PesaTrack logo and report heading to the print layout so browser **Print → Save as PDF** carries the logo across all Reports module reports, not only account statements.
- Reuses the official logo assets already present in `frontend/public/`.

## Accounting treatment
- Assets = account balances + outstanding receivables.
- Liabilities = outstanding debts the user owes.
- Equity / Net Worth = Assets − Liabilities.
- Savings goals are not counted as a separate asset because the underlying funds are already reflected in account balances.
- Transfers are not treated as income or expenses.
- Currencies remain separate; no exchange-rate conversion is applied.
- Unrecorded cash, property, investments and other assets are excluded.

## API
`GET /financial/balance-sheet?asOf=YYYY-MM-DD`

The endpoint is read-only and user-scoped. It does not modify database records or require a Prisma migration.

## Safe installation
1. Extract this package into a **new folder**.
2. Copy your existing `.env` file into the corresponding backend folder (do not replace it with a sample).
3. Keep using your existing PostgreSQL database and Docker volume.
4. From the project folder, run `docker compose up -d --build`.
5. Do **not** run `docker compose down -v`, `prisma migrate reset`, or delete your PostgreSQL volume.

## Verification status
The source package was inspected and updated. Dependencies were not installed in this environment, so frontend/backend production builds and runtime API tests have **not** been executed here. Please share the build output if any error appears; do not assume the build has passed.
