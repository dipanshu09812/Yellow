# QueuePulse backend

Express.js API over **Supabase Postgres** (no MongoDB). All data lives in
Supabase; the service-role key is server-only and must never reach the
frontend.

## Run

```bash
cd backend
cp .env.example .env   # fill in SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
npm install
npm start              # http://localhost:4000
npm run dev            # with --watch reload
```

Check it is up: `GET /health` returns `{ ok: true, supabaseConfigured: true }`.

## Auth

- `POST /api/v1/auth/register` — **name, email, password only**. New users
  are Students by default. Email confirmation is OFF in the Supabase
  project, so sign-up works immediately. Creates a `profiles` row
  (id = auth user id, role `student`).
- `POST /api/v1/auth/login` — email + password, returns the Supabase session.
- `GET /api/v1/auth/me` — needs `Authorization: Bearer <access_token>`.

Protected routes use `requireAuth` (verifies the Supabase JWT with
`supabase.auth.getUser`) and `requireRole('kitchen', 'admin')` where needed.

## API (base `/api/v1`)

| Route | Who |
|---|---|
| `GET /menu`, `GET /menu/:id` | public |
| `POST / PUT / DELETE /menu` | admin |
| `POST /orders` | student — reserves the slot atomically via `reserve_slot()`; full slot → `409 SLOT_FULL` + next free slot |
| `GET /orders/my-orders`, `GET /orders/:id` | student (own orders) |
| `GET /orders/kitchen` | kitchen, admin |
| `PATCH /orders/:id/status` | kitchen, admin — only valid transitions (`PLACED→ACCEPTED→PREPARING→READY→COLLECTED`, `CANCELLED`/`REJECTED` as allowed) |
| `POST /orders/:id/cancel` | student (own, PLACED/ACCEPTED only) — releases slot capacity via `release_slot()` |
| `GET /slots`, `GET /slots/availability` | public |
| `POST / PUT / DELETE /slots` | admin |
| `GET /inventory`, `GET /inventory/alerts` | kitchen, admin |
| `POST /inventory`, `PATCH /inventory/:id` | admin |
| `GET /analytics/overview`, `/peak-hours`, `/popular-items`, `/sales`, `/wastage` | admin |
| `GET /forecast/daily`, `GET /forecast/items` | public |
| `POST /forecast/generate` | admin |

## Deploy

Render (or Railway): create a Web Service from this repo, Root Directory
`backend`, Build Command `npm install`, Start Command `npm start`, and set
`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`,
`FRONTEND_URL` (your Vercel URL) as environment variables.
