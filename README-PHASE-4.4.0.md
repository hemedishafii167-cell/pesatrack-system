# PesaTrack 2.0 — Phase 4.4.0: AI Agent Foundation

## Included
- Authenticated backend endpoints: `GET /api/ai/status` and `POST /api/ai/chat`.
- Configurable OpenAI-compatible chat-completions provider using backend-only API credentials.
- Kiswahili (`sw`) and English (`en`) response modes.
- Input validation: 1–12 messages, maximum 4,000 characters per message.
- HTTPS required for remote provider endpoints.
- No database schema changes and no migration.

## Configure
Set these values in your existing local `.env` file (do not replace the file):

```env
AI_PROVIDER_API_KEY=your_private_provider_api_key
AI_PROVIDER_BASE_URL=https://api.openai.com/v1/chat/completions
AI_PROVIDER_NAME=OpenAI-compatible
AI_MODEL=gpt-4o-mini
```

The API key is passed only to the backend container. Do not put it in frontend `.env` files or source control. Then rebuild:

```bash
docker compose up -d --build
```

## API
Both endpoints require the existing JWT Bearer token.

`GET /api/ai/status`

`POST /api/ai/chat`

```json
{
  "language": "sw",
  "messages": [
    { "role": "user", "content": "Nisaidie kupanga bajeti yangu." }
  ]
}
```

## Current limitations
- This phase provides the secured provider connection foundation only; no chat UI is connected yet.
- Conversation requests are stateless; chat history is not persisted.
- The assistant has no access to personal financial records yet and is instructed not to invent account figures.
- No financial actions, transaction writes, payments, or budget changes are available.
- A valid provider API key and network access are required for chat responses. Without a key, status reports `configured: false` and chat returns HTTP 503.
- Full Docker/TypeScript build and live provider tests have not been run in this environment.
