# PesaTrack 2.0 — Phase 4.2.6.1
## Dashboard Accounting Logic Fix

### Changes
- Opening-balance transactions are now displayed as opening positions in Recent Transactions.
- Opening balances use a neutral icon and neutral amount styling rather than the expense styling.
- Opening balances display without a minus sign; the displayed amount is absolute, preventing a positive opening ledger entry from appearing as an expense.
- Dashboard period totals remain based only on `INCOME` and `EXPENSE` transactions. Opening balances are not added to income, expenses, or net cash flow.
- Transfer and adjustment transactions remain outside income/expense totals unless separately classified by their transaction type.

### Database
- No schema or data migration required.
- No database records are modified by this frontend-only fix.

### Install
1. Extract this ZIP into a new folder.
2. Copy your existing `.env` file into the extracted project folder.
3. Keep using your existing PostgreSQL Docker volume.
4. Run `docker compose up -d --build`.

Do not delete Docker volumes and do not run destructive database reset commands.
