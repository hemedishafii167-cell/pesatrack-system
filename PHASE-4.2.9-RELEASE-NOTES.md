# Phase 4.2.9 – Money Given & Digital Receipts

## Features
- New **Money Given** workspace.
- Record money given to a named recipient from a selected account.
- Supported classifications: LOAN, GIFT, DONATION, OTHER.
- Account ledger is debited atomically; insufficient balances are rejected.
- LOAN creates an `OWED_TO_ME` debt linked to the originating transaction. Existing debt repayment flow records repayments as account income and reduces the outstanding amount.
- GIFT, DONATION and OTHER are recorded as expenses.
- Unique receipt number and persisted recipient, purpose and classification.
- Printable receipt layout; choose **Save as PDF** in the browser print dialog.
- Receipt history is shown in the Money Given workspace.

## Accounting treatment
- Loan disbursement is recorded as `ADJUSTMENT` to reduce the account balance without inflating expense totals; it creates a receivable debt.
- Gifts, donations and other payments are recorded as `EXPENSE`.
- Loan repayments continue through the existing debt payment flow and are recorded as `INCOME` to the selected account.

## Database
Additive Prisma migration: `20261125190000_money_given_receipts`.
It adds receipt metadata to financial transactions and links a loan debt to its originating transaction. Existing rows and ledger entries are preserved.

## Install
Keep your existing `.env` and PostgreSQL Docker volume. Extract the package and run:
```bash
docker compose up -d --build
```
The backend container runs `prisma migrate deploy` at startup before starting the API. Do not use `docker compose down -v`.
