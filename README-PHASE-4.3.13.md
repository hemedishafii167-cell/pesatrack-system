# PesaTrack 2.0 – Phase 4.3.13

Advanced Financial Intelligence API. See `PHASE-4.3.13-ADVANCED-FINANCIAL-INTELLIGENCE.md`.

No database migration is needed. Keep the current `.env` and PostgreSQL volume.

```bash
docker compose up -d --build
```

Endpoint: `GET /financial/intelligence?days=90` (JWT required).
