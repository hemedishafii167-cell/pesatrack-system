# Phase 4.3.6 – Advanced Debt Analytics & Reporting

## Included
- Debt direction filter: all debts, money I owe, and money owed to me.
- Person and status filters retained and expanded.
- Currency-separated summary cards for outstanding balance, paid amount, and repayment percentage.
- Debt payment progress column with percentage and progress bar.
- Debt age in days from the recorded borrowed date.
- Overdue days calculated from due date while an outstanding balance remains.
- CSV export includes direction, status, paid, outstanding, repayment percentage, debt age, and overdue days.
- Existing debt and payment records are read-only in this report enhancement.

## Data safety
No schema or database migration is introduced. Existing PostgreSQL data and Docker volumes are preserved. Do not run `docker compose down -v` or reset Prisma migrations.

## Install
1. Extract this ZIP into a new folder.
2. Copy the existing `.env` file into the new project folder.
3. Keep using the existing PostgreSQL database and Docker volume.
4. Run `docker compose up -d --build`.
5. Open Reports → Debts.

Build has not been verified on the user's Mac; confirm with the local Docker build and share any error output if it occurs.
