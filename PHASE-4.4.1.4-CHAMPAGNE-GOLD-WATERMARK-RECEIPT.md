# Phase 4.4.1.4 – Champagne Gold Watermark Receipt

## Changes
- Changed the receipt sheet background to a muted champagne gold (`#F5EBD2`).
- Replaced the large emerald receipt hero block with a restrained header and thin divider.
- Kept the amount and key headings in deep emerald; gold is limited to subtle accents.
- Added a low-opacity diagonal PesaTrack / Personal Finance watermark behind receipt content.
- Applied the same design to the print-only receipt so browser PDF/print output matches the preview.
- Kept receipt data, sharing actions, logo asset reference, and backend/database untouched.

## Install
Merge the included project files and run `docker compose up -d --build`.
Preserve `.env` and the existing PostgreSQL volume. No database migration is required.

## Verification
ZIP archive integrity checked. Docker/TypeScript build and physical PDF print test have not been run in this environment.
