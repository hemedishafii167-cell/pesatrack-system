# PesaTrack 2.0 – Phase 4.3.1.2
## Dashboard Date Filter & Refresh Fix

### Changes
- Expanded dashboard period selector: Last 7 days, This month, Last month, Last 3 months, Last 6 months, This year, Last year, and Custom range.
- Added From / To date controls for Custom range, with date-bound constraints.
- Applied the selected period consistently to dashboard income, expenses, net cash flow, category breakdowns, recent transactions, and monthly trend chart.
- Kept account balances as current account balances (a point-in-time balance, not a period flow) and debt overview as current outstanding balances.
- Refresh now re-fetches accounts, transactions, and debts with `cache: no-store`, displays a loading state, disables repeated clicks while loading, and records the last successful refresh time.
- Added responsive styling for custom date controls and refresh feedback.

### Data and deployment safety
- No database schema changes or migrations.
- No changes to `.env` or Docker volume configuration.
- Existing PostgreSQL data is preserved.

### Install
1. Extract this package to a new folder.
2. Copy your existing `.env` into the extracted project.
3. Keep using the existing PostgreSQL Docker volume.
4. Run `docker compose up -d --build`.

Do not run `docker compose down -v`.

### Verification
ZIP integrity checked. Frontend dependency installation timed out in the build environment, so TypeScript and Docker builds still require verification on the user's Mac.
