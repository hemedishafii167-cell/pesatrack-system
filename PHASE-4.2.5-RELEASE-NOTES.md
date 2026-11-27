# PesaTrack 2.0 – Phase 4.2.5: Advanced Expense Insights

## What's new
- Added Expense Insights tab under Reports.
- Category spending breakdown grouped by currency, with amount, share and transaction count.
- Monthly expense trend, kept separate by currency.
- Uncategorized expense count and explicit Uncategorized grouping.
- Category drill-down filter and transaction detail table.
- CSV export for the selected insight category.

## Data handling
- Uses existing transaction data and date filters.
- Does not infer missing categories or descriptions.
- Different currencies are never added together.
- No database migration is required.

## Installation
1. Extract into a new folder.
2. Copy your existing `.env` file.
3. Keep the existing PostgreSQL Docker volume.
4. Run `docker compose up -d --build`.
