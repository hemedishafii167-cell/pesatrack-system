# PesaTrack 2.0 — Phase 4.3.11

Smart Notification Center. See `PHASE-4.3.11-SMART-NOTIFICATION-CENTER.md` for feature scope, API routes, migration and installation steps.

Preserve the current `.env` and PostgreSQL volume. Apply the additive migration with `docker compose exec backend npx prisma migrate deploy` after rebuilding.
