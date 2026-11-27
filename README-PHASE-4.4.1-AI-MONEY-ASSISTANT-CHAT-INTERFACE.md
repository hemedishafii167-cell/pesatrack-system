# PesaTrack 2.0 – Phase 4.4.1: AI Money Assistant Chat Interface

## Included
- Adds an authenticated AI Money Assistant page to the application sidebar.
- Provides a responsive chat interface with Swahili/English copy based on the app language setting.
- Includes suggested prompts, new-chat reset, loading and error states, and a clear AI limitations notice.
- Uses the existing authenticated API client to call `GET /ai/status` and `POST /ai/chat`.
- Keeps conversation messages in page memory only; this phase does not persist chat history.

## Important limitations
- The Phase 4.4.0 backend explicitly states that account, transaction, debt, balance and budget data access is not enabled. The assistant must not claim to have inspected these records.
- This phase does not implement financial tools, agent actions, payment execution, or database changes.
- The AI provider must be configured on the backend using the existing `AI_PROVIDER_API_KEY`, `AI_PROVIDER_BASE_URL`, `AI_PROVIDER_NAME`, and `AI_MODEL` environment variables.

## Installation
1. Back up the current source folder.
2. Extract this package and merge the project files into the existing project.
3. Preserve the existing `.env` file and Docker volumes.
4. Build and start using `docker compose up -d --build`.
5. Open the application, sign in, and select **AI Money Assistant** in the sidebar.

No Prisma migration is required. Do not run `docker compose down -v` or reset the database.

## Verification status
The ZIP archive integrity is checked. A Docker build, TypeScript build, browser test, and live AI-provider test have not been run in this environment.
