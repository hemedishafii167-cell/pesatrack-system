# PesaTrack 2.0 – Phase 4.2.9.1
## Debt Account Linkage & Loan Receipts

### Changes
- The Debt Register form now requires an account selection for both debt directions.
- `OWED_TO_ME`: funds lent are debited from the selected account; insufficient balance is rejected.
- `I_OWE`: borrowed funds are credited to the selected account; they are recorded as an adjustment, not income.
- Both directions create a posted adjustment transaction, ledger entry, linked debt record, idempotency key, and receipt number in one serializable database transaction.
- Debt Register now displays the originating account and receipt number.
- The generated receipt is available in Money Given / Generated Receipts. Loan-received receipts identify the lender as the source and the user as the recipient.
- Existing Money Given loan flow remains unchanged and continues to create its linked debt automatically; do not record the same loan again through the Debt form.

### Accounting treatment
| Direction | Account ledger | Income/expense classification |
|---|---|---|
| Owed to me | Negative (debit) | Adjustment; not expense |
| I owe | Positive (credit) | Adjustment; not income |

Debt repayments continue to use the existing payment flow and selected account.

### Database
- No schema changes and no new migration are required. This phase uses the existing `ADJUSTMENT`, `receipt_number`, `money_given_type`, and `originating_transaction_id` fields.
- Existing PostgreSQL records and Docker volumes are preserved.

### Install
Preserve the existing `.env` and PostgreSQL volume, then run:

```bash
docker compose up -d --build
```
