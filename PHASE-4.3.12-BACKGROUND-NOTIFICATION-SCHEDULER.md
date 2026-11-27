# Phase 4.3.12 — Background Notification Scheduler

## Purpose
Generate in-app financial notifications on the backend on a recurring schedule, including when no browser session is open.

## Implementation
- Runs an initial scan when the NestJS notification service starts.
- Re-scans all registered users every 5 minutes by default.
- Uses the existing notification generation rules for recurring bills, due debts, budget thresholds and savings-goal milestones/deadlines.
- Uses the existing `(userId, eventKey)` unique key/upsert to avoid duplicate notifications.
- Prevents overlapping scans within the same backend process and logs per-user failures without stopping scans for other users.
- Stops the interval cleanly when the NestJS application shuts down.
- Configurable with `NOTIFICATION_SCAN_INTERVAL_MS` (minimum 60,000 ms; default 300,000 ms).

## Data and migration
- No schema changes and no new migration.
- Existing notification records and financial data are preserved.
- No SMS, email, browser push or mobile push delivery is included; this phase creates in-app notification records only.
- Low-balance alerts are not included because no user-configurable low-balance threshold exists in the current data model/UI.

## Deployment
Preserve the current `.env` and PostgreSQL Docker volume. Rebuild the backend using the existing Compose project:

```bash
docker compose up -d --build
```

No Prisma migration command is required for this phase.

## Verification status
Source changes and ZIP integrity checked. Full Docker build and runtime scheduling tests were not run in this environment because project dependencies are not installed here.
