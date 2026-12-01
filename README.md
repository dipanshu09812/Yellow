# QueuePulse — Smart Campus Canteen Management System

QueuePulse is a smart campus canteen operating system. Students order ahead,
pick a 15-minute pickup slot, and collect with a digital token. Kitchen staff
see live orders grouped by slot. Admins see analytics, forecasts and inventory.

**Defining feature: QueuePulse doesn't just manage orders. It manages demand
before the queue even forms.**

Stack: **React + Vite frontend, Express.js backend, Supabase (Postgres)
database.** No MongoDB. The app works fully on seeded demo data without
Supabase; connect Supabase for the real database and real sign-up / sign-in.

Live: https://queuepulse-nine.vercel.app/ · Code: `dipanshu09812/Yellow`

## Folder structure — easy to understand

```
QueuePulse/
├── frontend/                 # React + Vite app (what users see, deployed on Vercel)
│   ├── src/
│   │   ├── main.jsx  App.jsx  index.css
│   │   ├── supabaseClient.js # Supabase client + real Auth helpers
│   │   ├── data/seed.js      # menu, slots, demo users, 30-day history, forecast
│   │   ├── lib/analytics.js  # slot enforcement, status transitions, live meter
│   │   └── components/
│   │       ├── Landing.jsx   # Hero, Features, How it works, Roles, Live meter, Footer
│   │       ├── Login.jsx     # sign-in (email+password) / register (name+email+password)
│   │       ├── StudentView.jsx  KitchenView.jsx  AdminView.jsx
│   ├── package.json  vite.config.js  index.html  .env.example
├── backend/                  # Express.js API (optional, for Render/Railway)
│   ├── src/
│   │   ├── server.js         # app entry, mounts /api/v1
│   │   ├── lib/supabase.js   # anon + service-role clients (service key = server only)
│   │   ├── lib/rules.js      # status transitions + token sequence
│   │   ├── middleware/auth.js# requireAuth (Supabase JWT) + requireRole
│   │   └── routes/
│   │       ├── auth.js  menu.js  orders.js  slots.js
│   │       ├── inventory.js  analytics.js  forecast.js
│   ├── package.json  .env.example  README.md
├── database/                 # Supabase (Postgres) — the database
│   ├── supabase/schema.sql   # 8 tables, RLS, reserve_slot()/release_slot(), seed data
│   └── README.md             # how to run the schema in the SQL Editor
├── vercel.json               # builds frontend/ (Vercel)
├── .env.example              # placeholders only — NO real keys
└── README.md                 # this file
```

## Flow — landing page first

Every visitor opens on the **landing page first** (`/`): Hero, Features,
How it works, Roles, Live slot meter, Footer. Nobody is redirected straight
to login or to a dashboard.

- From the landing page, click **Order as Student / Kitchen / Admin** to
  sign in, or **Register** to sign up.
- After sign-in / sign-up you are redirected to the dashboard for your role:
  Student → student dashboard, Kitchen → kitchen board, Admin → admin console.
- If you are already signed in and visit `/`, you stay on the landing page
  and see a **“Go to dashboard”** button instead of being auto-redirected.

## Sign-up / sign-in (real, not demo-only)

Real auth is **Supabase Auth**. Email confirmation is **OFF** in the
Supabase project, so sign-up works immediately — no confirmation email.

- **Register:** name, email and password **only** — no student ID, no role
  selection. New users register as **Student** by default. A `profiles` row
  (id = auth user id, role `student`) is created; if RLS blocks that insert
  the sign-up still succeeds and the failure is only logged.
- **Log in:** email + password only. Session is restored on reload
  (`getSession` + `onAuthStateChange`); log out signs out of Supabase too.
- If Supabase is not configured (`VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`
  missing), the app falls back to clearly-labelled **one-tap demo logins**:

| Role | Email | Password |
|---|---|---|
| Student | `student@queuepulse.demo` | `demo1234` |
| Kitchen | `kitchen@queuepulse.demo` | `demo1234` |
| Admin | `admin@queuepulse.demo` | `demo1234` |

## Setup

### 1. Database (Supabase) — run this first

**`database/supabase/schema.sql` has NOT been run in the Supabase project
yet.** Until it runs, the project has no tables and the app uses seeded
demo data. See `database/README.md` for the steps: Supabase Dashboard →
SQL Editor → paste the whole file → Run. It creates 8 tables
(`profiles`, `categories`, `menu_items`, `orders`, `pickup_slots`,
`inventory`, `forecasts`, `notifications`), RLS policies, the atomic
`reserve_slot()` / `release_slot()` functions, and seed rows
(menu, slots — 1:00–1:15 PM starts at 27/30 — inventory, forecast).

Supabase project: **QueuePulse**
- Project URL: `https://uockkwnkyatphydhsgkj.supabase.co`
- Region: Mumbai (`ap-south-1`) · Ref: `uockkwnkyatphydhsgkj`

### 2. Frontend

```bash
cd frontend
cp .env.example .env   # VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY
npm install
npm run dev            # http://localhost:5173
npm run build          # production build into frontend/dist/
```

### 3. Backend (optional — the frontend works without it)

```bash
cd backend
cp .env.example .env   # SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
npm install
npm start              # http://localhost:4000, GET /health
```

See `backend/README.md` for the full `/api/v1` route list. The service-role
key is server-only — never put it in the frontend.

## Deploy on Vercel

1. Import `dipanshu09812/Yellow` in Vercel (account Dipanshu, Hobby plan).
2. The root `vercel.json` builds `frontend/` (`cd frontend && npm run build`,
   output `frontend/dist`). Alternatively set Root Directory to `frontend/`
   in Vercel and use the default Vite preset.
3. Add environment variables `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_ANON_KEY`, then **Deploy**.
4. Render alternative for the backend: Web Service, Root Directory `backend`,
   Build `npm install`, Start `npm start`, same Supabase env vars.

## Landing page sections

- **Hero** — “QueuePulse — skip the queue, not lunch.” + live meter + role buttons.
- **Features** — Smart Slot Allocation, Live Queue Meter, AI Kitchen Forecast,
  Cook-Ahead Intelligence, Digital Pickup Token, Food Waste Intelligence —
  each with a short description and an example.
- **How it works** — Student → Kitchen → Admin (3 steps) + the 3-step ordering flow.
- **Roles** — Student / Kitchen / Admin cards with a button to each dashboard.
- **Live slot meter preview** — every slot with booked/capacity and green/yellow/red level.
- **Footer** — project, features and who it is built for.
Palette: Deep Navy / Electric Purple / Orange, responsive on mobile and desktop.

## Mandatory demo scenario (PRD §18)

1. Open the app — you land on the landing page. Log in as Student (one tap).
2. Add a **Samosa** to the cart.
3. Pick the **1:00–1:15 PM** pickup slot.
4. Click **“Demo: fill 1:00–1:15 slot to 30/30”** in the cart panel
   (or place orders until it fills — it starts at 27/30).
5. Try to place one more order on 1:00–1:15 PM.
   **Expected:** the system refuses the full slot and offers
   **1:15–1:30 PM** — one tap books that slot instead.
6. Open the **Kitchen** dashboard — all accepted orders appear, grouped
   by pickup slot.
7. Change an order to **PREPARING** then **READY** — the student tracker
   updates. Enter the token (e.g. `QP-1042`) in Pickup Verification to
   mark it **COLLECTED**.
8. Open **Admin → Analytics** — peak slots, popular items, 30-day revenue
   and cook-ahead suggestions are shown.

## Key business rules (enforced, not just UI)

- **Slot capacity:** `placeOrder` in `frontend/src/lib/analytics.js` refuses
  an order when `booked >= capacity` and suggests the next free slot.
  In Supabase, `reserve_slot()` does the same atomically
  (`booked_count < capacity`); the backend (`backend/src/routes/orders.js`)
  uses that RPC and releases the slot if order creation fails.
- **Order flow:** `PLACED → ACCEPTED → PREPARING → READY → COLLECTED`,
  terminal states `CANCELLED`, `REJECTED`. Invalid transitions
  (e.g. `PLACED → COLLECTED`) are rejected — see `ALLOWED_TRANSITIONS`.
- **Cancellation:** only `PLACED` / `ACCEPTED` orders can be cancelled;
  cancelling releases slot capacity.
- **Tokens:** every confirmed order gets a unique token, starting `QP-1042`.

## Security — no .env, no secrets in the repo

- No `.env` file is committed — `.env` is gitignored at every level.
  Only `.env.example` files with placeholders are in the repo.
- Only the Supabase **anon** key is used in the frontend (in Vercel env
  vars, never in code). The **service-role** key is backend-only.
- RLS is enabled on all 8 Supabase tables; a signed-up user can only
  insert/update their own `profiles` row.
