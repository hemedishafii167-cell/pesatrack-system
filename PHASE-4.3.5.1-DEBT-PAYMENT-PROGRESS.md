# Phase 4.3.5.1 — Debt Payment Progress

- Added a repayment progress bar to each debt card.
- Percentage is calculated as paid amount divided by original debt amount, clamped to 0–100%.
- Shows the percentage and a visual bar for both debts owed and debts receivable.
- Uses existing `amount` and `paidAmount` values; no database schema changes or data migration.
- Responsive layout for mobile screens.

## Update
Extract into a new folder, copy the existing `.env`, keep the existing PostgreSQL volume, then run `docker compose up -d --build`. Do not use `docker compose down -v`.
