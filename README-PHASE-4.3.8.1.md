# Phase 4.3.8.1 – Installation

This update separates general monthly budget alerts from category-specific alerts and aligns category thresholds. No database migration is required.

1. Extract the ZIP to a new folder.
2. Copy your existing `.env` file into the project root.
3. Keep the existing PostgreSQL volume.
4. Run `docker compose up -d --build`.
5. Open **Budgets**. Review the General budget alert and the alerts shown under each category budget.

Do not use `docker compose down -v` and do not reset Prisma migrations.
