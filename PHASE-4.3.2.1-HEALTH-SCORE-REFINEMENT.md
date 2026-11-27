# Phase 4.3.2.1 — Financial Health Score Refinement

## Fixes
- Savings rate is now displayed as a non-negative savings percentage. When expenses meet or exceed income, savings rate is 0%; the cash-flow explanation separately reports the exact deficit.
- Cash-flow, savings-rate, debt-exposure, and savings-goal components now include contextual explanations.
- The scorecard requires recorded income in the selected currency and period. If income is unavailable, it displays insufficient data instead of generating a potentially misleading score.
- Keeps the existing 30/25/25/20 score weights and current-balance debt exposure model.

## Data and migration
- No database schema changes.
- No Prisma migration.
- Existing `.env` and PostgreSQL volume remain unchanged.

## Installation
Extract the package, preserve the existing `.env`, use the existing PostgreSQL volume, then run:

```bash
docker compose up -d --build
```

Do not run `docker compose down -v`.
