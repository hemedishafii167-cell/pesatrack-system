# Phase 4.3.3 — Financial Forecasting & Cash Flow Prediction

## What changed
- Added authenticated `GET /api/financial/forecast?currency=TZS&months=6` endpoint.
- Added Overview dashboard forecasting panel with 3-, 6- and 12-month horizons.
- Added projected account-balance line chart and expected monthly income-versus-expenses bar chart.
- Added interactive scenarios: current trend, expenses reduced by 20%, income increased by 20%, and combined changes.
- Forecasts remain separated by currency.

## Forecast method
- Uses posted `INCOME` and `EXPENSE` transactions only.
- Excludes transfers, opening balances, loan disbursements recorded as adjustments, and savings transfers from income/expense averages.
- Uses recent activity in a rolling three-calendar-month window. If activity began partway through that window, the average begins at the first active month.
- If the current month is partial, its recorded amounts are converted to a monthly run-rate using elapsed days and the number of days in that month.
- Starts projected balances from the current ledger balance across the user's active accounts in the selected currency.
- Projects monthly net cash flow cumulatively for the selected horizon.

## Important limitations
- This is a trend-based estimate, not a guarantee or machine-learning prediction.
- It assumes recent income and expenses continue.
- Irregular events, future bills, debt due dates, planned purchases and unrecorded commitments are not deducted yet.
- Fewer than three months of history should be treated as low-confidence; the dashboard displays a caution message.
- The current month may be partial and is normalized to a monthly run-rate.
- No currency conversion is performed.

## Database
- No schema change or migration is required.
- Existing PostgreSQL data, `.env` and Docker volumes are preserved.

## Installation
1. Extract this release into a new folder.
2. Copy the existing `.env` into the extracted project.
3. Keep using the existing PostgreSQL Docker volume.
4. Run `docker compose up -d --build`.

Do not run `docker compose down -v` and do not delete the PostgreSQL volume.

## Verification status
ZIP integrity has been checked. A complete Docker/TypeScript build was not verified in the packaging environment because dependency installation could not complete; verify the build on the development Mac.
