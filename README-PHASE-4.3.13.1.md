# PesaTrack 2.0 – Phase 4.3.13.1

This package adds the Financial Intelligence dashboard UI and connects it to the Phase 4.3.13 backend endpoint.

- API: `GET /financial/intelligence?days=90`
- Periods: 30 / 90 / 180 / 365 days
- Currency separation is preserved.
- Rule-based insights are explicitly labelled; this is not an AI advice engine.
- No database migration is included.

See `PHASE-4.3.13.1-FINANCIAL-INTELLIGENCE-DASHBOARD.md` for scope and installation notes.

Keep your existing `.env` and PostgreSQL Docker volume. Rebuild using `docker compose up -d --build`.
