# PesaTrack 2.0 – Phase 4.3.8.1
## Budget Calculation & Dual-Level Alerts

### Changes
- Separated general monthly budget alerts from category-specific budget alerts.
- General alerts compare all posted expense transactions for each currency against the sum of budgets in that currency. Currency totals remain separate.
- Category-specific alerts compare only posted expenses matching that budget's category, currency and selected month.
- Added category alert thresholds: 50% notice, 80% warning, 100% and above exceeded.
- General alerts use the same 50%, 80% and 100% thresholds and are explicitly labelled as general.
- Uncategorized transactions remain visible in top spending categories but are not assigned to a named category budget.
- Clarified the budget overview label and singular budget count.

### Data and compatibility
- No Prisma schema changes or database migration are required.
- Existing budgets and financial transactions are read only; no records are rewritten or deleted.
- TZS, USD and other currencies continue to be calculated separately.

### Install
1. Extract this ZIP into a new folder.
2. Copy the existing `.env` file into the project root.
3. Keep using the existing PostgreSQL Docker volume.
4. Run `docker compose up -d --build`.
5. Open PesaTrack → Budgets and check both general and category-level alerts.

Do not run `docker compose down -v` or reset Prisma migrations.

### Verification
The ZIP archive integrity is checked. A full frontend/backend build has not been run in this environment; verify the Docker build on the development Mac.
