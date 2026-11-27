# PesaTrack 2.0 – Phase 4.2.8.2: Fixed Sidebar Navigation

## Issue addressed
The entire application page was scrolling, causing the sidebar brand/logo and navigation to move out of view when the user scrolled through long dashboard analytics.

## Changes
- Desktop sidebar is fixed to the viewport and remains visible while the main workspace scrolls.
- Main content is offset to the right of the fixed sidebar at desktop widths.
- Tablet sidebar width and main-content offset remain aligned.
- Mobile navigation retains its slide-in drawer behavior; the main content has no desktop offset.
- Sidebar itself can scroll internally on short screens, keeping all navigation items reachable.
- Sidebar bottom support/privacy/sign-out area remains anchored after the navigation content when space allows.

## Data and database safety
- CSS-only frontend change.
- No database schema changes.
- No Prisma migration.
- No PostgreSQL volume or `.env` changes required.

## Installation
1. Extract the ZIP into a new folder.
2. Copy the existing `.env` file into the extracted project folder.
3. Keep using the existing PostgreSQL Docker volume.
4. Run `docker compose up -d --build`.

Do not run `docker compose down -v`.
