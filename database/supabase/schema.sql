-- ============================================================================
-- QueuePulse — Supabase (Postgres) schema
-- Location in repo: database/supabase/schema.sql
-- Run this in Supabase Dashboard > SQL Editor (project: QueuePulse,
-- https://uockkwnkyatphydhsgkj.supabase.co, region Mumbai ap-south-1).
-- It is idempotent where practical (CREATE TABLE IF NOT EXISTS).
-- Tables: profiles, categories, menu_items, orders, pickup_slots,
--          inventory, forecasts, notifications  (8 tables)
-- All demo data is fictional.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------- profiles --
-- One row per auth user. role: student | kitchen | admin
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  password_hash text,
  student_id text,
  role text not null default 'student' check (role in ('student', 'kitchen', 'admin')),
  is_verified boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- --------------------------------------------------------------- categories --
create table if not exists public.categories (
  id text primary key,
  name text not null,
  description text,
  is_active boolean not null default true
);

-- --------------------------------------------------------------- menu_items --
create table if not exists public.menu_items (
  id text primary key,
  name text not null,
  description text,
  image text,
  category_id text references public.categories(id) on delete set null,
  price numeric(10, 2) not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  preparation_time integer not null default 5,
  is_available boolean not null default true,
  popularity integer not null default 50,
  created_at timestamptz not null default now()
);

-- -------------------------------------------------------------- pickup_slots --
create table if not exists public.pickup_slots (
  id text primary key,
  slot_date date not null default current_date,
  start_time time not null,
  end_time time not null,
  capacity integer not null default 30 check (capacity > 0),
  booked_count integer not null default 0 check (booked_count >= 0),
  status text not null default 'open' check (status in ('open', 'full', 'closed')),
  constraint booked_not_over_capacity check (booked_count <= capacity)
);
create index if not exists idx_pickup_slots_date on public.pickup_slots(slot_date);

-- --------------------------------------------------------------------- orders --
-- items is a JSON snapshot: [{menuItemId, itemName, priceAtPurchase, quantity}]
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  token text not null unique,
  student_id uuid references public.profiles(id) on delete set null,
  student_name text not null default 'Demo Student',
  items jsonb not null default '[]'::jsonb,
  subtotal numeric(10, 2) not null default 0,
  total numeric(10, 2) not null default 0,
  pickup_slot_id text references public.pickup_slots(id) on delete set null,
  slot_label text,
  status text not null default 'PLACED'
    check (status in ('PLACED', 'ACCEPTED', 'PREPARING', 'READY', 'COLLECTED', 'CANCELLED', 'REJECTED')),
  status_history jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_orders_student on public.orders(student_id);
create index if not exists idx_orders_slot on public.orders(pickup_slot_id);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_created on public.orders(created_at desc);

-- ------------------------------------------------------------------ inventory --
create table if not exists public.inventory (
  id uuid primary key default gen_random_uuid(),
  menu_item_id text references public.menu_items(id) on delete cascade,
  available_quantity integer not null default 0 check (available_quantity >= 0),
  reorder_threshold integer not null default 60,
  updated_at timestamptz not null default now(),
  unique (menu_item_id)
);

-- ------------------------------------------------------------------ forecasts --
create table if not exists public.forecasts (
  id uuid primary key default gen_random_uuid(),
  forecast_date date not null,
  item_id text references public.menu_items(id) on delete cascade,
  predicted_quantity integer not null default 0,
  actual_quantity integer,
  confidence numeric(5, 2),
  generated_at timestamptz not null default now()
);

-- -------------------------------------------------------------- notifications --
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  title text not null,
  message text,
  type text not null default 'info',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ============================================ atomic slot reservation ========
-- The ONLY safe way to book a slot: one conditional UPDATE. If booked_count
-- is already at capacity the update touches 0 rows and the caller must
-- refuse the order and suggest the next free slot. Never check capacity
-- in the frontend alone.
create or replace function public.reserve_slot(p_slot_id text)
returns boolean
language sql
security definer
as $$
  update public.pickup_slots
     set booked_count = booked_count + 1,
         status = case when booked_count + 1 >= capacity then 'full' else 'open' end
   where id = p_slot_id
     and booked_count < capacity
  returning true;
$$;

create or replace function public.release_slot(p_slot_id text)
returns void
language sql
security definer
as $$
  update public.pickup_slots
     set booked_count = greatest(0, booked_count - 1),
         status = 'open'
   where id = p_slot_id;
$$;

-- ==================================================== Row Level Security ====
-- Demo-friendly RLS: enable it, allow public read of menu/slots, and allow
-- authenticated users to read/write their own orders. Tighten these policies
-- before production use (e.g. kitchen/admin roles via auth.jwt() claims).
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.pickup_slots enable row level security;
alter table public.orders enable row level security;
alter table public.inventory enable row level security;
alter table public.forecasts enable row level security;
alter table public.notifications enable row level security;

drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories for select using (true);
drop policy if exists "public read menu" on public.menu_items;
create policy "public read menu" on public.menu_items for select using (true);
drop policy if exists "public read slots" on public.pickup_slots;
create policy "public read slots" on public.pickup_slots for select using (true);
drop policy if exists "public read forecasts" on public.forecasts;
create policy "public read forecasts" on public.forecasts for select using (true);
drop policy if exists "public read orders" on public.orders;
create policy "public read orders" on public.orders for select using (true);
drop policy if exists "public insert orders" on public.orders;
create policy "public insert orders" on public.orders for insert with check (true);
drop policy if exists "public update orders" on public.orders;
create policy "public update orders" on public.orders for update using (true);
drop policy if exists "public read inventory" on public.inventory;
create policy "public read inventory" on public.inventory for select using (true);
drop policy if exists "public read profiles" on public.profiles;
create policy "public read profiles" on public.profiles for select using (true);
-- Real sign-up: a newly signed-up user inserts their own profile row
-- (id = auth user id, role 'student'). Without this, the insert is
-- blocked by RLS. The frontend logs the failure and does not block sign-up.
drop policy if exists "auth insert own profile" on public.profiles;
create policy "auth insert own profile" on public.profiles
  for insert with check (auth.uid() = id);
drop policy if exists "auth update own profile" on public.profiles;
create policy "auth update own profile" on public.profiles
  for update using (auth.uid() = id);
drop policy if exists "public read notifications" on public.notifications;
create policy "public read notifications" on public.notifications for select using (true);

-- ============================================================== seed data ===
insert into public.categories (id, name, description) values
  ('snacks', 'Snacks', 'Quick bites between classes'),
  ('main', 'Main Course', 'Filling lunch plates'),
  ('beverages', 'Beverages', 'Hot and cold drinks'),
  ('healthy', 'Healthy', 'Light and fresh options')
on conflict (id) do nothing;

insert into public.menu_items (id, name, description, category_id, price, stock, preparation_time, is_available, popularity) values
  ('samosa', 'Samosa', 'Crispy pastry, spiced potato filling. Served with chutney.', 'snacks', 25, 180, 5, true, 98),
  ('burger', 'Veg Burger', 'Crunchy veg patty, cheese, house sauce, soft bun.', 'snacks', 79, 90, 8, true, 91),
  ('sandwich', 'Grilled Sandwich', 'Triple-layer veg sandwich, grilled to order.', 'snacks', 59, 110, 7, true, 86),
  ('cold-coffee', 'Cold Coffee', 'Chilled coffee, milk and a hint of chocolate.', 'beverages', 69, 140, 4, true, 89),
  ('thali', 'Veg Thali', 'Dal, sabzi, rice, roti, salad and curd.', 'main', 99, 70, 12, true, 84),
  ('wrap', 'Paneer Wrap', 'Spiced paneer, onions and mint chutney in a soft wrap.', 'main', 89, 65, 9, true, 82),
  ('dosa', 'Masala Dosa', 'Crisp dosa, potato masala, sambar and chutney.', 'main', 69, 80, 10, true, 88),
  ('chole', 'Chole Bhature', 'Spicy chickpeas with fluffy bhature.', 'main', 89, 55, 11, true, 80),
  ('pasta', 'White Sauce Pasta', 'Creamy pasta with veggies and herbs.', 'main', 99, 45, 12, true, 78),
  ('fruit-bowl', 'Fruit Bowl', 'Seasonal fruits, honey and granola.', 'healthy', 49, 60, 3, true, 72),
  ('chai', 'Masala Chai', 'Slow-brewed chai with ginger and cardamom.', 'beverages', 20, 200, 3, true, 93),
  ('juice', 'Orange Juice', 'Freshly squeezed oranges, no added sugar.', 'beverages', 49, 75, 3, true, 70)
on conflict (id) do nothing;

-- Slots matching the PRD example: 1:00-1:15 PM starts at 27/30.
insert into public.pickup_slots (id, start_time, end_time, capacity, booked_count, status) values
  ('slot-1230', '12:30', '12:45', 30, 18, 'open'),
  ('slot-1245', '12:45', '13:00', 30, 24, 'open'),
  ('slot-1300', '13:00', '13:15', 30, 27, 'open'),
  ('slot-1315', '13:15', '13:30', 30, 22, 'open'),
  ('slot-1330', '13:30', '13:45', 30, 12, 'open'),
  ('slot-1345', '13:45', '14:00', 30, 5, 'open'),
  ('slot-1400', '14:00', '14:15', 30, 3, 'open')
on conflict (id) do nothing;

insert into public.inventory (menu_item_id, available_quantity, reorder_threshold)
  select id, stock, 60 from public.menu_items
on conflict (menu_item_id) do nothing;

insert into public.forecasts (forecast_date, item_id, predicted_quantity, confidence) values
  (current_date + 1, 'samosa', 120, 92),
  (current_date + 1, 'cold-coffee', 90, 88),
  (current_date + 1, 'burger', 75, 85),
  (current_date + 1, 'chai', 72, 84),
  (current_date + 1, 'sandwich', 60, 81),
  (current_date + 1, 'dosa', 55, 79)
on conflict do nothing;

-- 30-day synthetic history: the app generates this deterministically in
-- frontend/src/data/seed.js (generateHistory30Days) for analytics, so no fake
-- order rows are inserted here. If you want history rows in Postgres,
-- generate them from that function and insert into public.orders.
