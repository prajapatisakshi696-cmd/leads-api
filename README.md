# Real Estate Leads API

An authenticated API for a Greater Toronto Area real estate team. It stores leads in Supabase and supports creating, listing, viewing, and updating them.

## Run locally and test

1. Install dependencies: `npm ci`
2. Copy `.env.example` to `.env.local`. Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `API_KEY` to your own values. Keep `.env.local` private.
3. Run `supabase/migrations/001_create_leads.sql` in your Supabase SQL Editor.
4. Start the app with `npm run dev` and open `http://localhost:3000`.
5. Run tests with `npm test` (Vitest).

Send `x-api-key: 16d0be690e2941eddcbba7bb42ea5e1f606fd60940e1e5f5g` with every request. Never send the Supabase service-role key to a browser or API client. The home page also has an API Playground.

## Endpoints

Examples use `test-key` and a sample UUID; replace them with your API key and a real lead ID. Responses below are shortened to show their shape.

**Create — `POST /api/leads`** (phone must be a valid Canadian number):

```sh
curl -X POST http://localhost:3000/api/leads -H "x-api-key: test-key" -H "Content-Type: application/json" -d '{"name":"Alex Smith","phone":"416-555-1234","source":"website","budget":850000,"notes":"Call this week"}'
```

Returns `201`: `{"data":{"id":"<id>","name":"Alex Smith","phone":"+14165551234","source":"website","status":"new","notes":[{"note":"Call this week"}]}}`

**List — `GET /api/leads?status=new&source=website&limit=20`**

```sh
curl "http://localhost:3000/api/leads?status=new&source=website&limit=20" -H "x-api-key: test-key"
```

Returns `200`: `{"data":[{"id":"<id>","name":"Alex Smith","status":"new"}],"pagination":{"limit":20,"next_cursor":null}}`

**View one — `GET /api/leads/123e4567-e89b-12d3-a456-426614174000`**

```sh
curl http://localhost:3000/api/leads/123e4567-e89b-12d3-a456-426614174000 -H "x-api-key: test-key"
```

Returns `200`: `{"data":{"id":"<id>","name":"Alex Smith","status":"new","notes":[{"note":"Call this week"}]}}` (notes are oldest first).

**Update — `PATCH /api/leads/123e4567-e89b-12d3-a456-426614174000`** (send a status, a note, or both):

```sh
curl -X PATCH http://localhost:3000/api/leads/123e4567-e89b-12d3-a456-426614174000 -H "x-api-key: test-key" -H "Content-Type: application/json" -d '{"status":"contacted","note":"Left a voicemail"}'
```

Returns `200`: `{"data":{"id":"<id>","status":"contacted","notes":[{"note":"Call this week"},{"note":"Left a voicemail"}]}}`

Errors have the shape `{"error":{"code":"...","message":"...","details":[]}}`. Common status codes: `400` invalid input, `401` missing or wrong API key, `404` unknown lead, `409` duplicate phone, `422` invalid status change, and `500` unexpected server error. A duplicate response also includes `existing_id`.

## Assumptions and decisions

- A normalized Canadian phone number is the unique lead identifier. The API checks for an existing lead and the database has a unique constraint to catch simultaneous requests. Duplicates return `409` and the existing ID.
- New leads always start as `new`. Allowed changes are `new → contacted → qualified → closed_won`; `closed_lost` is allowed from each open status. Closed statuses cannot be changed.
- Lists sort newest first and use an opaque `next_cursor` for the next page. `limit` defaults to 20 and is capped at 100. Filters support status and source.
- Phone numbers are stored in E.164 form. Email is trimmed and lowercased. Notes are stored separately so each lead can have a history.

## Tests and next steps

Tests cover authentication, input validation, phone normalization, duplicate handling (including a database uniqueness race), status transitions, pagination, and route errors. With more time, I would add rate limiting, per-client API keys, a status-change audit log, OpenAPI docs, and a database transaction for saving a new lead and its first note together.

## AI use

I used Codex to help organize this README and the demo guide. It initially missed that Postman’s web Cloud Agent cannot reach `localhost`; after checking the Postman error, I corrected the instructions to use the Desktop Agent or a deployed URL. For any AI tools used while building the API, add the tool, task, and one checked or corrected suggestion here.
