# Phase 4.3.4 – Recurring Bills

1. Extract this package into a new working folder.
2. Copy your existing `.env` into the extracted project.
3. Keep using your existing PostgreSQL Docker volume.
4. Run `docker compose up -d --build`.
5. Open **Recurring bills** from the sidebar.

Create a bill and choose its expense category and account. The account is only debited after you explicitly select **Mark as Paid**. This release does not initiate automatic bank/mobile-money payments.

The migration adds a new table only. Do not delete the PostgreSQL volume and do not run `docker compose down -v`.
