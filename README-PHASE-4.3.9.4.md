# PesaTrack 2.0 — Phase 4.3.9.4

Advanced Cash Flow Classification release.

See `PHASE-4.3.9.4-ADVANCED-CASH-FLOW-CLASSIFICATION.md` for classification rules and installation.

**Important:** Preserve your current `.env` and PostgreSQL Docker volume. This release includes an additive nullable database migration. After rebuilding containers, run:

```bash
docker compose exec backend npx prisma migrate deploy
```

Then open Reports → Cash Flow. Do not run `docker compose down -v` or `prisma migrate reset`.
