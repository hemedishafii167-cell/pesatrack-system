# Phase 4.3.13.1 – Financial Intelligence Dashboard UI

## Scope
This phase connects the Financial Intelligence page to the authenticated `GET /financial/intelligence?days=90` endpoint introduced in Phase 4.3.13.

## Included
- New **Financial intelligence / Akili ya kifedha** navigation item and page.
- Period selector: 30, 90, 180 and 365 days.
- Currency-separated income, expenses, net cash flow and savings-rate KPI cards.
- Monthly income-versus-expenses trend chart.
- Top five expense categories per currency.
- Rule-based observation cards returned by the backend.
- Empty, loading and API-error states.
- Theme-aware styling using the existing application CSS variables.
- Clear methodology note: deterministic rule-based analysis, not AI-generated advice; only POSTED income and expense transactions are included; currencies are not combined.

## API and data
Uses the existing authenticated endpoint. No database schema changes or migrations are introduced in this phase. The UI does not fabricate figures or convert currencies.

## Installation
1. Back up your project directory and database before replacing source files.
2. Extract this package and use the included project folder as the source baseline, while retaining your current `.env` and Docker database volume.
3. Rebuild with `docker compose up -d --build`.
4. Open **Financial intelligence** from the sidebar.

No volume deletion or database reset is required. Do not run `docker compose down -v` or `prisma migrate reset`.

## Verification status
The ZIP archive was integrity-checked. A full frontend TypeScript build, Docker build and browser/runtime test were not run in this environment; verify these on the target Mac before treating the phase as production-ready.
