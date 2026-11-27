# Phase 4.3.11 — Smart Notification Center

## Delivered
- Database-backed, user-scoped in-app notifications.
- Bell popover with unread indicator, read state, mark-all-as-read and recent notification history.
- Automatic reminders derived from existing records:
  - Active recurring bills due or overdue within the next 7 days.
  - Open debts due or overdue within the next 7 days, using outstanding balance after recorded payments.
  - Current-month budget threshold alerts at 50%, 80% and 100%.
  - Savings-goal progress milestones at 50%, 75% and 100%, plus target-date reminders within 7 days.
- Idempotent event keys prevent duplicate notifications for the same bill/debt/date or budget/goal milestone.
- Notifications are isolated by authenticated user.
- 60-second client refresh while the authenticated app is open.

## API
- `GET /notifications` — refreshes financial triggers and returns latest 50 notifications.
- `GET /notifications/unread-count` — unread count.
- `PATCH /notifications/:id/read` — marks one user's notification read.
- `PATCH /notifications/read-all` — marks all of the user's notifications read.

## Data and safety
- Additive `notifications` table only; no existing financial records are changed.
- No changes to `.env` or Docker volume configuration.
- SMS, email, push notifications and configurable low-balance thresholds are not included in this phase.
- Reminders are generated when the app requests notifications; the app polls every 60 seconds while open. This is not a background worker when the app is closed.

## Installation
1. Extract into a new folder.
2. Copy the existing `.env` unchanged.
3. Keep the existing PostgreSQL Docker volume.
4. Run `docker compose up -d --build`.
5. Run `docker compose exec backend npx prisma migrate deploy`.

Do not run `docker compose down -v` or `prisma migrate reset`.
