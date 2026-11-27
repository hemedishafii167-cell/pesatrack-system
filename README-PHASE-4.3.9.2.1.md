# PesaTrack 2.0 — Phase 4.3.9.2.1
## Professional Accounting Balance Sheet Layout

### What changed
- Reworked Reports > Balance Sheet into a traditional, single-column accounting statement inspired by the supplied reference.
- Added a statement header with the official PesaTrack logo, report date and reporting currency.
- Presented Assets, Liabilities and Owners' Equity as formal accounting sections, with subtotals and highlighted grand totals.
- Added an As-at date and currency filter. Each currency remains separate; no exchange-rate conversion or cross-currency addition is performed.
- Added the accounting equation: Assets = Liabilities + Owners' Equity, with a balanced/out-of-balance indicator.
- Updated Balance Sheet CSV export to respect the selected currency and include total liabilities plus owners' equity.
- Added print-specific A4 styling for the accounting statement. Existing shared report print branding remains in place for other reports.

### Accounting treatment and limitations
- Account balances and outstanding receivables are presented as assets.
- Outstanding debts the user owes are presented as liabilities.
- Owners' equity is calculated as Assets less Liabilities (net worth). The application does not currently store contributed capital and retained earnings as separate accounting records, so these are not fabricated or split into unsupported figures.
- The application does not record enough asset/liability maturity information to reliably classify items as current versus non-current. The statement therefore uses neutral account-balance and outstanding-payable groupings rather than guessing maturity classifications.
- Unrecorded cash, property, investments and other assets are excluded. Savings goals are not double-counted because their funds remain included in account balances.

### Backend/API
Uses the existing endpoint:
`GET /financial/balance-sheet?asOf=YYYY-MM-DD`

No database schema changes or migrations are introduced in this layout update.

### Installation
1. Extract this ZIP into a new project folder.
2. Copy your existing `.env` into the matching backend/frontend locations as used by your current setup.
3. Keep your existing PostgreSQL database and Docker volume. Do not run destructive reset commands.
4. From the project root, run `docker compose up -d --build`.
5. Open Reports > Balance Sheet and check the date, currency, figures and print preview.

### Verification status
TypeScript/TSX source syntax was checked with the installed TypeScript transpiler. Full frontend/backend builds and runtime tests were not run because project dependencies are not installed in this environment.
