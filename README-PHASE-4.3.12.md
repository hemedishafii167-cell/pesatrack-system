# PesaTrack 2.0 — Phase 4.3.12

Background Notification Scheduler.

- Scans all users at backend startup and every 5 minutes by default.
- Continues generating existing bill, debt, budget and savings notifications while the UI is closed.
- Idempotent notification upserts prevent duplicate event records.
- Optional interval override: `NOTIFICATION_SCAN_INTERVAL_MS` (minimum 60000).

Install:
1. Extract to a new folder.
2. Keep the existing `.env` file and PostgreSQL Docker volume.
3. Run `docker compose up -d --build`.
4. No database migration is needed.

This phase does not send SMS, email, browser push or mobile push notifications. Full build/runtime verification remains to be performed in the user's environment.
