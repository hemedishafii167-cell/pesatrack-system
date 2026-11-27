# Phase 4.3.7 – Financial Calendar & In-App Reminders

## Included
- Monthly calendar view with selectable dates and event markers.
- Active recurring bills appear on their next due date.
- Open debts with a due date appear as debt-payment or expected-receipt events, based on direction.
- Savings goals with target dates appear as goal milestones.
- Upcoming events, seven-day count and overdue count.
- Event amounts retain their original currencies; no cross-currency totals are calculated.
- Kiswahili/English labels and responsive layout.

## Reminder scope
This phase provides in-app calendar visibility only. It does not send SMS, email, push notifications, or automatically debit accounts. Recurring bills are shown using their current nextDueDate; this phase does not generate future occurrences or modify payment schedules.

## Data safety
No Prisma schema changes or database migration are required. Existing PostgreSQL data and volumes remain unchanged.

## Install
Extract into a new folder, copy the existing `.env`, keep the existing PostgreSQL volume, then run `docker compose up -d --build`. Do not run `docker compose down -v`.

Build status: package source prepared; build must be verified on the user's Mac.
