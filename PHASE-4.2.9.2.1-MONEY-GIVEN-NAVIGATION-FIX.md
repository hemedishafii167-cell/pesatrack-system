# Phase 4.2.9.2.1 – Money Given Navigation Fix

## Fix
- Added `Money Given` to the sidebar navigation section-selection allowlist.
- Added the Swahili/English label mapping for the `Money Given` sidebar item.
- The sidebar item now opens `MoneyGivenPage`, where Generated Receipts and receipt actions are available.

## Receipt workflow
- Generated Receipts remain available inside Money Given.
- View opens the receipt preview.
- PDF opens the browser print dialog; choose Save as PDF.
- WhatsApp prepares the receipt details and reminds the sender to attach the saved PDF.
- Email prepares a message with receipt details.

## Data safety
- No database schema or migration changes.
- No database volume changes.
- Preserve the existing `.env` and PostgreSQL volume.

## Installation
Extract this package into a new folder, copy the existing `.env`, retain the existing PostgreSQL volume, then run:

```bash
docker compose up -d --build
```

ZIP integrity is checked. Run the Docker build locally to verify the frontend and backend in the user's environment.
