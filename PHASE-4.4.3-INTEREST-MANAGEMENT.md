# PesaTrack 2.0 – Phase 4.4.3: Interest Management

## Scope
- Added a fixed monetary `interestAmount` field to debts. No percentage-based interest is used.
- Existing debts receive `interest_amount = 0` through the migration default.
- Principal remains the amount recorded in the financial transaction and account ledger.
- Total debt is calculated as principal + interest.
- Payments reduce the total debt (principal + interest) and cannot exceed the outstanding total.
- Debt list, balance sheet, net-worth calculations, and payment progress use the total including interest.
- Added interest entry and total preview to both debt-entry surfaces and the Money Given loan flow.
- Loan receipts show principal, interest, and total expected back when the response includes the loan details.

## Database migration
`backend/prisma/migrations/20261126170000_debt_interest_amount/migration.sql`

The migration adds `debts.interest_amount DECIMAL(20,4) NOT NULL DEFAULT 0`.

## Important accounting behaviour
Interest is not added to the account balance when a loan is created. Only the principal changes the account ledger. Interest is included in the receivable/payable balance and is reflected in the account when a payment is actually collected or paid.

## Validation status
Source changes and migration were reviewed for consistency. Automated TypeScript/Prisma builds were not run in this environment because the ZIP does not include `node_modules` or package lockfiles. Run Prisma generation, migration validation, and frontend/backend builds in the project environment before deploying.
