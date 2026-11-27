# PesaTrack 2.0 – Phase 4.3.4: Recurring Transactions & Bills

## Included
- Create recurring bill schedules with name, amount, currency, expense category, funding account, frequency (weekly/monthly/quarterly/yearly), next due date and notes.
- List upcoming and scheduled bills; pause/resume or delete a schedule.
- Explicit **Mark as Paid** action creates a posted expense, debits the selected account ledger and advances the next due date.
- Account balance is locked and checked inside a serializable database transaction; insufficient funds prevent payment.
- Idempotency key prevents duplicate posting for a repeated request.
- No automatic payment execution or background debit is performed.

## API
- GET/POST `/financial/recurring-bills`
- POST `/financial/recurring-bills/:id/pay`
- PATCH `/financial/recurring-bills/:id/active`
- DELETE `/financial/recurring-bills/:id`

## Database
Adds `recurring_bills` with foreign keys to user, account and expense category. Migration is additive and does not alter existing financial records.

## Install
Keep the existing `.env` and PostgreSQL volume. Run `docker compose up -d --build`; the existing startup migration deployment applies the new migration. Never use `docker compose down -v`.

## Verification
Archive integrity is checked. A full Docker/TypeScript build has not been verified in this environment; verify on the user's Mac and share build logs if errors occur.
