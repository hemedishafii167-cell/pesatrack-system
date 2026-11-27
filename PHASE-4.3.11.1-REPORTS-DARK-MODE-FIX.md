# Phase 4.3.11.1 — Reports Dark Mode UI Fix

## Scope
- Corrected dark-mode contrast and surface consistency within the Reports module.
- Dark surfaces now apply to report controls, tabs, overview panels, KPI cards, tables and report-specific panels.
- Date inputs/selects use dark form surfaces and readable text.
- Active report tab uses the PesaTrack gold accent with dark text.
- Secondary labels, balances, icons, dividers and chart tracks have dark-mode-specific contrast.
- Light mode styles are unchanged.

## Data and backend
- No API, database schema, notification logic or financial calculations changed.
- No database migration is required.

## Install
Preserve the existing `.env` and PostgreSQL Docker volume. Rebuild using the normal project deployment process.

## Verification
Source-level CSS patch only. Full frontend/backend build and browser runtime verification were not run in this environment.
