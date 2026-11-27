# Phase 4.3.9.3 — Comprehensive Cash Flow Statement

## Purpose
Restore accounting detail to Reports → Cash Flow and avoid reducing the report to three headline numbers.

## Report structure
1. Operating activities — cash received from posted income, cash paid for posted expenses, and net operating cash flow.
2. Investing activities — explicitly marked as not separately classified because the current schema has no investing transaction type.
3. Other cash adjustments — posted `ADJUSTMENT` inflows/outflows shown separately without assuming they are capital, borrowing, or investing.
4. Cash reconciliation — opening balance, net increase/decrease, and actual closing ledger balance.
5. Account detail — opening, income, expenses, transfers in/out, adjustments, and closing balance for each account.
6. Transfer disclosure — gross transfer in/out amounts, excluded from consolidated net cash movement.

## Calculation basis
Uses the existing `/financial/reconciliation` endpoint, which derives period movements from posted ledger entries and provides opening balance, income, expense, transfer, adjustment, expected closing, and actual closing values per account. Values are grouped by currency and never summed across currencies.

Consolidated net movement:
`Income - Expenses + Other inflows - Other outflows`

Internal transfers are omitted from consolidated net movement because they move cash between the user's own accounts. The account-level table still shows them.

## Scope and limitations
No database migration or new transaction type was introduced. The current data model does not separately classify investing activities, owner contributions/withdrawals, or loan principal and interest. The UI and CSV explicitly disclose these limits instead of inventing amounts.

## Files changed
- `frontend/src/reports/ReportsPage.tsx`
- `frontend/src/styles.css`
- Added this phase note and README.

## Verification status
Syntax-oriented TypeScript invocation found no syntax errors in the changed Cash Flow code; full typecheck/build could not complete because React, lucide-react, and project dependencies are not installed in this environment. Full local build/runtime verification remains required.
