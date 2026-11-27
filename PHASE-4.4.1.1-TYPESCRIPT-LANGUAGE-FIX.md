# PesaTrack 2.0 – Phase 4.4.1.1
## TypeScript language comparison build fix

Fixed `frontend/src/financial/AiMoneyAssistantPage.tsx`:
- LanguageContext defines `Language` as `'sw' | 'en'`.
- The assistant page previously compared the value to `'sw-TZ'`, which is outside that union and caused TS2367.
- Updated the check to `language === 'sw'`.

No database schema changes or migrations.
No `.env` or Docker volume changes.

## Build
Run:
```bash
docker compose up -d --build
```

The source-level fix is applied. A Docker build and browser test have not been run in this environment; verify on the target Mac.
