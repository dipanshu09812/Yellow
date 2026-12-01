# QueuePulse — Smart Campus Canteen Management System

QueuePulse is a smart campus canteen operating system. Students order ahead,
pick a 15-minute pickup slot, and collect with a digital token. Kitchen staff
see live orders grouped by slot. Admins see analytics, forecasts and inventory.

**Defining feature: QueuePulse doesn't just manage orders. It manages demand
before the queue even forms.**

Stack: **React + Vite + Supabase (Postgres)**. No MongoDB. The app works fully
on seeded demo data without Supabase; connect Supabase for the real database.

## Demo logins (one tap in the app)

| Role | Email | Password |
|---|---|---|
| Student | `student@queuepulse.demo` | `demo1234` |
| Kitchen | `kitchen@queuepulse.demo` | `demo1234` |
| Admin | `admin@queuepulse.demo` | `demo1234` |

Demo sign-in is for the demo only — it is not production JWT/bcrypt auth.
Student registration is also available in the app.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
npm run preview    # preview the production build
```

## Supabase setup

Supabase project already created: **QueuePulse**
- Project URL: `https://uockkwnkyatphydhsgkj.supabase.co`
- Region: Mumbai (`ap-south-1`)
- Ref: `uockkwnkyatphydhsgkj`

Steps:

1. Open the Supabase Dashboard for that project → **SQL Editor**.
2. Run the whole file `supabase/schema.sql`. It creates 8 tables
   (`profiles`, `categories`, `menu_items`, `orders`, `pickup_slots`,
   `inventory`, `forecasts`, `notifications`), RLS policies, the atomic
   `reserve_slot()` / `release_slot()` functions, and seed rows
   (menu, slots, inventory, tomorrow's forecast).
3. Go to **Project Settings → API** and copy the Project URL and the
   `anon` / `public` key.
4. Locally: copy `.env.example` to `.env` and fill in:
   ```
   VITE_SUPABASE_URL=https://uockkwnkyatphydhsgkj.supabase.co
   VITE_SUPABASE_ANON_KEY=<your anon key>
   ```
   Never commit `.env` — it is gitignored. Never use the `service_role` key
   in the frontend.
5. On Vercel: set the same two variables in
   Project Settings → Environment Variables, then redeploy.

The 30-day synthetic history used by Admin analytics is generated
deterministically in `src/data/seed.js` (`generateHistory30Days`) — no real
student names or personal data are used anywhere.

## Deploy on Vercel

1. Push this repo to GitHub: `dipanshu09812/Yellow`, branch `main`.
2. In Vercel (account Dipanshu, Hobby plan): **Add New → Project → Import**
   `dipanshu09812/Yellow`.
3. Framework preset: **Vite**. Build command `npm run build`,
   output directory `dist` (already set in `vercel.json`).
4. Add environment variables `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_ANON_KEY`, then **Deploy**.
5. Render alternative: create a Static Site on Render from the same repo,
   build command `npm run build`, publish directory `dist`, same env vars.

## Mandatory demo scenario (PRD §18)

1. Open the app, log in as Student (one tap).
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

- **Slot capacity:** `placeOrder` in `src/lib/analytics.js` refuses an order
  when `booked >= capacity` and suggests the next free slot. In Supabase,
  `reserve_slot()` does the same atomically (`booked_count < capacity`).
- **Order flow:** `PLACED → ACCEPTED → PREPARING → READY → COLLECTED`,
  terminal states `CANCELLED`, `REJECTED`. Invalid transitions
  (e.g. `PLACED → COLLECTED`) are rejected — see `ALLOWED_TRANSITIONS`.
- **Cancellation:** only `PLACED` / `ACCEPTED` orders can be cancelled;
  cancelling releases slot capacity.
- **Tokens:** every confirmed order gets a unique token, starting `QP-1042`.

## Project structure

```
package.json  vite.config.js  index.html  vercel.json  .env.example
src/
  main.jsx  App.jsx  index.css  supabaseClient.js
  data/seed.js            # menu, slots, demo users, 30-day history, forecast
  lib/analytics.js        # slot enforcement, status transitions, live meter
  components/
    Landing.jsx  Login.jsx  StudentView.jsx  KitchenView.jsx  AdminView.jsx
supabase/schema.sql       # full Postgres schema + RLS + seed data
```

## Notes

- Images are emoji-based food icons in this repo (no binary assets), so the
  repo stays small and deployable.
- Vercel account on file: Dipanshu (Hobby), `vercel.com/dipanshu7`.
  No QueuePulse project exists on Vercel yet — import `dipanshu09812/Yellow`
  as above.
