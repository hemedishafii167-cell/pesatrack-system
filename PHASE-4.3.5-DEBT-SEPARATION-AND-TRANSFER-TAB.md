# Phase 4.3.5 – Debt Separation and Transfer Transactions

## Changes
- Debt register is now split into two direction-specific views: **Debts I owe** (`I_OWE`) and **Debts owed to me** (`OWED_TO_ME`).
- Each view shows only debts of its selected direction, with an item count and its existing payment history/actions.
- The Transactions tabs now use **Transferring**, **Income**, **Expenses**, and **Debts**. The former **All** tab has been replaced by **Transferring**.
- The transfer form and transaction history are shown under **Transferring**. The history filters to `TRANSFER` transactions only.
- Existing debt records, transaction records, and database schema are unchanged. No migration is required.

## Installation
1. Extract this ZIP into a new folder.
2. Copy your existing `.env` file into the new project folder.
3. Keep using the existing PostgreSQL Docker volume and database.
4. Run `docker compose up -d --build` from the project folder.
5. Refresh PesaTrack and open **Debts** or **Transactions**.

Do not remove Docker volumes or reset Prisma migrations.
