# Real Estate Leads API

A small authenticated REST API for a Greater Toronto Area real estate team to capture, find, and update leads. It uses Next.js App Router route handlers and Supabase Postgres; the existing database schema is unchanged.

## Run locally

1. Install dependencies with `npm ci`.
2. Copy `.env.example` to `.env.local` and set the three environment variables below using your own Supabase project and API key.
3. Apply `supabase/migrations/001_create_leads.sql` to that Supabase project.
4. Start the server with `npm run dev`. Run the test suite with `npm test`.

The home page includes an API playground. Select an endpoint, enter your API key, and submit a request to try it from the browser. The key stays in page memory and is sent only to this API; do not use a production key on a shared computer.

Environment variable names: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `API_KEY`.

Send `x-api-key: <your API_KEY>` with every request. Never expose the service-role key to a client.

## Endpoints

Examples use `test-key` as a fake API key. Replace it with your local value.

### Create a lead

```sh
curl -X POST http://localhost:3000/api/leads \
  -H "x-api-key: test-key" -H "Content-Type: application/json" \
  -d '{"name":"Alex Smith","phone":"(416) 555 1234","email":"ALEX@example.com","source":"website","budget":850000,"looking_for":"A detached home","notes":"Prefers west end"}'
```

```json
{"data":{"id":"123e4567-e89b-12d3-a456-426614174000","name":"Alex Smith","phone":"+14165551234","email":"alex@example.com","source":"website","budget":850000,"looking_for":"A detached home","status":"new","created_at":"2026-01-02T03:04:05.000Z","updated_at":"2026-01-02T03:04:05.000Z","notes":[{"id":"123e4567-e89b-12d3-a456-426614174001","lead_id":"123e4567-e89b-12d3-a456-426614174000","note":"Prefers west end","created_at":"2026-01-02T03:04:05.000Z"}]}}
```

### List leads

Optional filters are `status` and `source`. `limit` defaults to 20 and is capped at 100. Pass `next_cursor` back as `cursor` to fetch the next page.

```sh
curl "http://localhost:3000/api/leads?status=new&source=website&limit=20" -H "x-api-key: test-key"
```

```json
{"data":[{"id":"123e4567-e89b-12d3-a456-426614174000","name":"Alex Smith","phone":"+14165551234","email":"alex@example.com","source":"website","budget":850000,"looking_for":"A detached home","status":"new","created_at":"2026-01-02T03:04:05.000Z","updated_at":"2026-01-02T03:04:05.000Z"}],"pagination":{"limit":20,"next_cursor":null}}
```

### Get a lead and its notes

```sh
curl http://localhost:3000/api/leads/123e4567-e89b-12d3-a456-426614174000 -H "x-api-key: test-key"
```

```json
{"data":{"id":"123e4567-e89b-12d3-a456-426614174000","name":"Alex Smith","phone":"+14165551234","email":"alex@example.com","source":"website","budget":850000,"looking_for":"A detached home","status":"new","created_at":"2026-01-02T03:04:05.000Z","updated_at":"2026-01-02T03:04:05.000Z","notes":[{"id":"123e4567-e89b-12d3-a456-426614174001","lead_id":"123e4567-e89b-12d3-a456-426614174000","note":"Prefers west end","created_at":"2026-01-02T03:04:05.000Z"}]}}
```

### Change status and/or append a note

```sh
curl -X PATCH http://localhost:3000/api/leads/123e4567-e89b-12d3-a456-426614174000 \
  -H "x-api-key: test-key" -H "Content-Type: application/json" \
  -d '{"status":"contacted","note":"Left a voicemail"}'
```

```json
{"data":{"id":"123e4567-e89b-12d3-a456-426614174000","name":"Alex Smith","phone":"+14165551234","email":"alex@example.com","source":"website","budget":850000,"looking_for":"A detached home","status":"contacted","created_at":"2026-01-02T03:04:05.000Z","updated_at":"2026-01-02T04:05:06.000Z","notes":[{"id":"123e4567-e89b-12d3-a456-426614174001","lead_id":"123e4567-e89b-12d3-a456-426614174000","note":"Prefers west end","created_at":"2026-01-02T03:04:05.000Z"},{"id":"123e4567-e89b-12d3-a456-426614174002","lead_id":"123e4567-e89b-12d3-a456-426614174000","note":"Left a voicemail","created_at":"2026-01-02T04:05:06.000Z"}]}}
```

Errors use `{ "error": { "code": "...", "message": "...", "details": [] } }`. For example:

```json
{"error":{"code":"DUPLICATE_LEAD","message":"A lead with this phone number already exists.","details":[{"field":"phone","message":"A lead with this phone number already exists."}],"existing_id":"123e4567-e89b-12d3-a456-426614174000"}}
```

```json
{"error":{"code":"INVALID_STATUS_TRANSITION","message":"Cannot change status from \"new\" to \"closed_won\". Allowed next statuses: contacted, closed_lost.","details":[]}}
```

## Decisions and assumptions

- Phone numbers are parsed using Canada as the default and stored in E.164; valid non-Canadian numbers are rejected. Email is trimmed/lowercased, an empty email is omitted, and a blank `looking_for` is omitted.
- A normalized phone number identifies duplicates. The API checks first and also handles the database unique-constraint race; duplicate responses include `existing_id`.
- Creation always starts in `new`. Client-supplied `status`, `created_at`, and `updated_at` fields are ignored.
- Status changes follow `new → contacted → qualified → closed_won`, with `closed_lost` reachable from each non-final state. No skipping, repeating, or changing a final status is allowed.
- Validation and malformed JSON return 400, unauthenticated requests 401, missing or malformed IDs 404, duplicate phones 409, invalid transitions 422, and unexpected errors a generic 500. Unexpected errors are logged server-side.
- Lists sort by `(created_at DESC, id DESC)` and use opaque cursors for stable pagination. Limits above 100 are capped; non-positive or non-integer limits are rejected.
- One shared API key is compared in constant time. Missing server configuration fails closed. Supabase service-role access is restricted to server-side code.

## Next steps

For production, I would add rate limiting, per-client hashed API keys, a status-change audit log, soft delete, and an OpenAPI specification. Creating a lead and its optional first note currently uses separate database requests, so a database transaction/RPC would make that operation atomic.

## How I used AI tools

TODO: Fill this section in.
