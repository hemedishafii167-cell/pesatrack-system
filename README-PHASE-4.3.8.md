# Phase 4.3.8 – Installation

This release enhances the existing Budgets module with spending insights and month-end projections.

1. Extract the ZIP to a new folder.
2. Copy your current `.env` file into the extracted project root.
3. Do not remove or recreate the existing PostgreSQL volume.
4. From the project root run:

```bash
docker compose up -d --build
```

5. Open **Budgets** from the sidebar and select a month.

No database migration is needed. Existing budgets, transactions, accounts and debt records are retained. Do not use `docker compose down -v`.
