# PesaTrack 2.0 – Phase 4.2.8: Advanced Financial Analytics

## Dashboard chart additions
- Expense ranking by category using an interactive horizontal bar chart. Selecting a bar filters recent transactions to that category.
- Account balance comparison using a vertical bar chart for the selected currency.
- Debt position comparison showing amounts owed to the user versus amounts the user owes, separated by currency.
- All chart tooltips format values in the selected currency; no cross-currency aggregation is introduced.
- Empty states are shown when the selected currency has no relevant data.

## Compatibility and data safety
- Uses existing dashboard API data and existing Recharts dependency.
- No database schema changes or migrations.
- Preserve the existing `.env` and PostgreSQL Docker volume when upgrading.

## Build verification
- ZIP archive integrity is checked.
- A full Docker/TypeScript build has not been verified in the user's environment. Please run the build locally and share any error log.
