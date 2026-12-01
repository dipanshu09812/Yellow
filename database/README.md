# QueuePulse database — Supabase (Postgres)

The database is **Supabase Postgres**. There is no MongoDB anywhere in
this project.

## What to run — this is the one file that still needs running

**File: `database/supabase/schema.sql`** — this has NOT been run in the
Supabase project yet. Until it is run, the project has no tables and the
app runs on its seeded demo data.

Steps (do this once, in the Supabase Dashboard):

1. Open the Supabase project **QueuePulse**
   (`https://uockkwnkyatphydhsgkj.supabase.co`, Mumbai `ap-south-1`).
2. Go to **SQL Editor → New query**.
3. Paste the whole contents of `database/supabase/schema.sql` and click
   **Run**. It is idempotent (`CREATE TABLE IF NOT EXISTS`), so running
   it twice is safe.
4. Check **Table Editor** — you should see 8 tables:
   `profiles`, `categories`, `menu_items`, `orders`, `pickup_slots`,
   `inventory`, `forecasts`, `notifications`.

## What the schema does

- **8 tables** with indexes on orders (student, slot, status, created).
- **Atomic slot booking:** `reserve_slot(slot_id)` is `SECURITY DEFINER`
  and does one conditional update (`booked_count < capacity`). If the
  slot is already full it reserves nothing — the backend then refuses
  the order with `SLOT_FULL` and suggests the next free slot.
  `release_slot(slot_id)` frees capacity on cancellation / failed orders.
- **Row Level Security (RLS)** is enabled on all 8 tables. Menu, slots,
  categories and forecasts are publicly readable; orders can be inserted
  publicly (demo) and read by their owner; a signed-up user can insert
  and update their own `profiles` row (`auth.uid() = id`). Tighten the
  order policies to owner-only before production use.
- **Seed data:** 4 categories, 12 menu items, 7 pickup slots
  (1:00–1:15 PM starts at 27/30, matching the PRD example), inventory
  rows, and tomorrow's forecast (Samosa 120, Cold Coffee 90, …).
- **Auth:** sign-up uses Supabase Auth. Email confirmation is **OFF**
  (Authentication → Sign In / Providers → User Signups → “Confirm
  email” is unchecked), so new users can sign in immediately after
  registering with name, email and password.
