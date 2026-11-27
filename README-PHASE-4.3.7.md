# PesaTrack 2.0 – Phase 4.3.7

Financial Calendar & In-App Reminders.

1. Extract this ZIP into a new folder.
2. Copy your existing `.env` file.
3. Keep using your existing PostgreSQL database and Docker volume.
4. Run `docker compose up -d --build`.
5. Open **Financial calendar** from the sidebar.

No database migration is required. Do not delete Docker volumes. This phase displays in-app reminders only; it does not send SMS/email/push notifications or make automatic payments.
