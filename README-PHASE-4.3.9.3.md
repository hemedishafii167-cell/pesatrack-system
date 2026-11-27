# PesaTrack 2.0 — Phase 4.3.9.3
## Comprehensive Cash Flow Statement

This release improves Reports → Cash Flow into a detailed, accounting-style Statement of Cash Flows.

### Included
- Operating activities: posted income, posted expenses, and net operating cash flow.
- Other cash adjustments: inflows and outflows recorded as `ADJUSTMENT`, shown separately because the current data model does not distinguish all adjustments as investing, borrowing, owner capital, or withdrawals.
- Cash reconciliation: opening balance, net movement, and closing ledger balance for the selected period.
- Per-account cash movement drill-down, including internal transfers.
- Currency-by-currency reporting. No cross-currency aggregation or implicit FX conversion.
- Internal transfers are disclosed separately and eliminated from consolidated net cash movement.
- CSV export contains statement sections, reconciliation, account detail, and transfer disclosures.
- Print/PDF uses the existing PesaTrack report branding and logo.

### Accounting/data limitations made explicit
- The current schema has no dedicated investing transaction classification. Investing activities are therefore identified as not separately classified, rather than fabricated as zero.
- `ADJUSTMENT` records can represent different events (including loan origination / money given and other adjustments). They are presented as other adjustments and are not labelled as owner financing.
- The existing schema does not track owner capital contributions, owner withdrawals, asset purchases/sales, or loan principal/interest separately as dedicated cash-flow categories.
- Income and expense transactions are grouped according to their stored transaction type. Debt collection/repayment transactions therefore remain included in income/expense totals because the current model records them that way.
- Figures use posted ledger entries and account reconciliation totals. Pending/voided transactions are excluded by the reconciliation service.

### Installation
1. Extract this ZIP into a new folder.
2. Keep your existing `.env` file and PostgreSQL Docker volume.
3. Rebuild using your existing environment:
   `docker compose up -d --build`
4. Open Reports → Cash Flow and select the period.

No Prisma schema or database migration was added in this phase.

### Verification
- Source edits and ZIP integrity checked.
- Full frontend/backend build and runtime verification were not run in this environment because project dependencies are not installed.
