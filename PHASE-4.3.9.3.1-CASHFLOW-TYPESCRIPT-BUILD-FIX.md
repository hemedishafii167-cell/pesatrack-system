# Phase 4.3.9.3.1 — Cash Flow TypeScript Build Fix

## Issue
The frontend TypeScript build failed in `frontend/src/reports/ReportsPage.tsx` with TS2367. The final fallback branch of `exportCsv()` compared `report` to `CASHFLOW` even though the preceding branch had already handled `CASHFLOW`, leaving only `OVERVIEW | BALANCE_SHEET` in the narrowed union.

## Fix
Removed the redundant `report === 'CASHFLOW'` comparison from the generic fallback CSV filter. Cash Flow CSV export remains handled by its dedicated earlier branch. Income and Expense filtering remain unchanged.

## Data safety
No database schema, migration, environment variable, Docker volume, or stored data changes are included.
