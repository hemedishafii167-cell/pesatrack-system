# Phase 4.3.13 – Advanced Financial Intelligence

## Included
- Authenticated `GET /financial/intelligence?days=90` endpoint.
- Rule-based analysis over posted INCOME and EXPENSE transactions.
- Currency-separated totals; no cross-currency conversion or aggregation.
- Net cash flow, savings-rate indicator, monthly trend, top expense categories and explanatory insights.
- Period can be 30–365 days (default 90).

## Calculation rules
- Transfers, opening balances and adjustments are excluded.
- Only POSTED INCOME and EXPENSE records are analysed.
- Savings rate = (income - expenses) / income × 100, only when income is positive.
- Category totals are kept separate per currency.
- This is deterministic rule-based financial analysis, not an AI model and not personalized investment advice.

## API
`GET /financial/intelligence?days=90`
Requires the existing JWT authentication.

## Installation
Use the existing `.env` and PostgreSQL volume. No schema change or migration is required.
Run `docker compose up -d --build`.

## Verification
The package was assembled from the supplied Phase 4.3.12 source. A full Docker build/runtime test was not run in this environment; verify with the user's local Docker build before relying on results.
