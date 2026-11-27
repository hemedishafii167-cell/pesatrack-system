# PesaTrack 2.0 — Phase 4.3.10

Advanced Financial Reports Overview.

1. Extract the ZIP into a new folder.
2. Copy your existing `.env` file into the new project folder.
3. Keep using your existing PostgreSQL database and Docker volume.
4. Run `docker compose up -d --build`.

No database migration is required for this phase. Do not run `docker compose down -v` or `prisma migrate reset`.

The Reports Overview now includes a polished financial snapshot, account balances, debt overview, income/expense comparison, recent transactions and currency-separated summaries. Existing report tabs are retained.

Build verification note: a full local build was not completed during package preparation because dependency installation timed out. Please share the build log if Docker reports an error.
