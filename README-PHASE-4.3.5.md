# PesaTrack 2.0 – Phase 4.3.5

This update separates the debt register into **I owe** and **Owed to me**, and replaces the Transactions **All** tab with **Transferring**.

No database migration is included or required. Existing records are preserved.

## Update
- Extract into a new folder.
- Copy your existing `.env` file.
- Reuse the existing PostgreSQL Docker volume.
- Run `docker compose up -d --build`.
- Refresh the browser.

Never run `docker compose down -v` or `prisma migrate reset` for this update.

See `PHASE-4.3.5-DEBT-SEPARATION-AND-TRANSFER-TAB.md` for details.
