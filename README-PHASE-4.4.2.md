# PesaTrack 2.0 – Phase 4.4.2

Transactions > Debts now supports adding a debt, viewing recorded debts, switching between debts owed and debts receivable, recording payments, and viewing payment history.

## Install
1. Extract this ZIP.
2. Merge the project files into your existing PesaTrack project.
3. Keep your existing `.env` and PostgreSQL Docker volume.
4. Run:

```bash
docker compose up -d --build
```

No Prisma migration is required.

## Verification
ZIP integrity was checked. Frontend build was not verified in this environment because dependency installation timed out. Please run the build locally and share the log if an error appears.
