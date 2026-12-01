import { createClient } from '@supabase/supabase-js'

// Supabase wiring. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env
// (see .env.example). When they are not set the app runs on seeded demo
// data in src/data/seed.js — no Supabase project is required to try it.
const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabaseConfigured = Boolean(url && anonKey)
export const supabaseUrl = url || ''
export const supabase = supabaseConfigured ? createClient(url, anonKey) : null

// Table names in supabase/schema.sql — use these with supabase.from(...)
//   profiles, categories, menu_items, orders, pickup_slots,
//   inventory, forecasts, notifications
export const TABLES = {
  profiles: 'profiles',
  categories: 'categories',
  menuItems: 'menu_items',
  orders: 'orders',
  pickupSlots: 'pickup_slots',
  inventory: 'inventory',
  forecasts: 'forecasts',
  notifications: 'notifications'
}
