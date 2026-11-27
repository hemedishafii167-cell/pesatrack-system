# Phase 4.4.1.2 – Sidebar Cleanup

## Changes
- Removed the duplicate AI Money Assistant link under Preferences. The single Workspace navigation item remains the only entry point and continues to open the AI Money Assistant page.
- Removed the non-functional My workspace / Personal account card from the top of the sidebar.
- Kept Settings, privacy notice, Help & Support, Sign out, and all existing Workspace navigation items.
- Removed the now-unused ChevronDown icon import.

## Data and migrations
- No backend changes.
- No database schema changes or migrations.
- Existing PostgreSQL data, Docker volumes, and `.env` are not modified.

## Apply
Merge the included source into the existing project, preserving `.env` and all Docker volumes, then run:

```bash
docker compose up -d --build
```

## Verification
Source-level inspection confirms that only one AI Money Assistant navigation item remains and the My workspace card markup has been removed. Frontend build was not verified in this environment.
