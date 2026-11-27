# PesaTrack 2.0 — Phase 4.2.7
## Interactive Dashboard Charts

### What's included
- Six-month income-versus-expenses trend chart.
- Interactive Line / Bar chart switch.
- Currency selector; currencies are never combined.
- Interactive spending-by-category doughnut chart.
- Click a doughnut segment or category legend item to filter the recent-transactions panel.
- Click a category spending row to select its currency and filter.
- Clear filter action in Recent Transactions.
- Responsive chart layouts for desktop and mobile.

### Data and accounting rules
- Charts use the existing financial transactions API data loaded by the dashboard.
- Only INCOME and EXPENSE transaction types contribute to the trend series.
- OPENING_BALANCE and TRANSFER records are excluded from income/expense chart totals.
- Category breakdown is grouped by currency.
- Monthly chart covers the latest six calendar months from transactions returned by the existing dashboard request (up to 200 records).
- No database schema or migration changes.

### Installation
1. Extract this ZIP into a new folder.
2. Copy your existing `.env` file into the extracted project folder.
3. Keep using your existing PostgreSQL Docker volume.
4. Run `docker compose up -d --build`.

Do not delete Docker volumes and do not run destructive database reset commands.

### Validation
ZIP archive integrity was checked. A local frontend build could not be completed because dependency installation timed out in the build environment. Please run the Docker build locally and share any build output if errors appear.
