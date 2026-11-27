# PesaTrack 2.0 – Phase 4.3.1: Savings Goals Integration

## Features
- Create savings goals with a target amount, currency, optional target date and destination account.
- Link each goal to an actual PesaTrack account.
- Add contributions by transferring money from a source account into the goal's destination account.
- Show saved amount, remaining amount, progress percentage and contribution count.
- Contributions are recorded as internal transfers, not income or expenses.
- Source and destination accounts must use the same currency; source and destination must differ.
- Insufficient source balances are rejected. Goal contributions and ledger entries are committed atomically.

## API
- `GET /financial/savings-goals`
- `POST /financial/savings-goals`
- `POST /financial/savings-goals/:id/contributions`
- `DELETE /financial/savings-goals/:id`

## Database
Additive Prisma migration: `20261125210000_savings_goals_and_contributions`.
Existing financial data is not dropped or rewritten.

## Install
Preserve the existing `.env` and PostgreSQL Docker volume, then run:

```bash
docker compose up -d --build
```

The backend startup migration deployment applies the new additive migration. Never use `docker compose down -v`.


## Phase 4.3.1.1 – Source and Destination Account Fix
- Contribution form now displays separate Source Account and Destination Account selectors.
- Both accounts are required, must be different, and must use the savings goal currency.
- Backend locks both accounts, checks ownership and source balance, then posts both ledger entries and the savings contribution atomically.
- Destination can be selected for each contribution; goal progress remains linked to the selected savings goal.
- No database schema migration is required.
