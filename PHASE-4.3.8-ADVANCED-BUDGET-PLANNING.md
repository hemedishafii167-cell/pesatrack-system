# PesaTrack 2.0 – Phase 4.3.8
## Advanced Budget Planning & Spending Control

### What changed
- Extended the existing monthly budget page rather than creating a duplicate budget module.
- Added a budget insights endpoint: `GET /financial/budget-insights?month=YYYY-MM`.
- Added currency-separated monthly summaries for actual spending, allocated budget, remaining amount, projected month-end spending, daily average and suggested daily limit for the remaining days.
- Added spending alerts at 50%, 80% and 100% of the combined budget for each currency.
- Added a top-five expense-category view, showing each category's currency and transaction count.
- Preserved the existing category budget create/update/delete workflow and per-category progress indicators.

### Data and compatibility
- No Prisma schema changes and no database migration are required.
- The feature reads existing posted expense transactions and existing budget records.
- Currency totals are kept separate; different currencies are not added together.
- Existing financial records are not modified.

### Install
1. Extract this ZIP into a new folder.
2. Copy the existing `.env` file into the new project folder.
3. Keep using the existing PostgreSQL Docker volume and uploads volume.
4. Run `docker compose up -d --build`.
5. Open PesaTrack → Budgets.

Do not run `docker compose down -v` and do not reset Prisma migrations.

### Verification note
The ZIP archive integrity was checked. A frontend/backend build was not run in this environment because project dependencies were not installed here; verify the Docker build on the development Mac before treating the release as production-ready.
