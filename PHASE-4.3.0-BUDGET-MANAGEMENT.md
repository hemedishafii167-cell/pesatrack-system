# PesaTrack 2.0 – Phase 4.3.0: Budget Management & Spending Control

## Included
- Monthly budgets by active expense category and currency.
- Create or update a category budget for a selected month.
- Actual spending is calculated from posted EXPENSE transactions in the selected month, category and currency.
- Remaining budget, percentage used, transaction count and status indicators.
- 80% warning, 90% critical and 100% exceeded thresholds.
- Delete a budget without deleting or modifying transactions.
- Dedicated Budgets navigation page.

## Accounting rules
- Budgets do not create ledger entries and do not change account balances.
- Only posted expense transactions count toward budget usage.
- Income, transfers, opening balances, loan principal and debt repayments recorded as non-expense adjustments are excluded.
- Different currencies are displayed separately; no implicit currency conversion is performed.
- Budgets are monthly and category-specific.

## Database
- Additive Prisma migration: `20261125200000_monthly_budgets`.
- Creates `budgets` with user and category foreign keys and a unique key per user/category/currency/month.
- Existing users, accounts, transactions, debts and ledger entries are not deleted or reset.

## Install
1. Extract into a new folder.
2. Copy the existing `.env` file.
3. Keep using the existing PostgreSQL Docker volume.
4. Run `docker compose up -d --build`.
5. Backend startup runs `prisma migrate deploy` and applies the additive migration.

Do not run `docker compose down -v` and do not reset Prisma migrations.
