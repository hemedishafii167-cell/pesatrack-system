# PesaTrack 2.0 – Phase 4.2.8.3: Fixed Top Bar Navigation

## Issue addressed
The desktop sidebar was fixed, but the top bar scrolled away with the dashboard content.

## Changes
- Main workspace now owns vertical scrolling on desktop and mobile.
- Top bar is sticky at the top of the main workspace with a stacking level above dashboard content.
- Sidebar remains fixed on desktop and retains its independent mobile drawer behavior.
- Dashboard/report/settings content scrolls beneath the top bar.
- Top bar retains the existing desktop and mobile heights (75px / 62px).

## Data and database safety
- CSS-only frontend change.
- No database schema changes.
- No Prisma migration.
- No API or transaction logic changes.
- No PostgreSQL volume or `.env` changes required.

## Installation
1. Extract the ZIP into a new folder.
2. Copy your existing `.env` file into the extracted project folder.
3. Keep using your existing PostgreSQL Docker volume.
4. Run `docker compose up -d --build`.

Do not run `docker compose down -v`.
