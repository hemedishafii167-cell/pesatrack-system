## Authentication API (Phase 2)
- `POST /api/auth/register` — `{ "fullName": "...", "email": "...", "password": "at least 10 chars" }`
- `POST /api/auth/login` — `{ "email": "...", "password": "..." }`
- `GET /api/auth/me` — requires `Authorization: Bearer <accessToken>`

Access tokens expire after 15 minutes. Refresh-token rotation, password reset, email verification and rate limiting are not implemented yet and must be completed before production use.
