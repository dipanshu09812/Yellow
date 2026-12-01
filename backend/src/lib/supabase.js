import { createClient } from '@supabase/supabase-js'

// Supabase clients for the backend.
// - anon client: verifies user JWTs (auth.getUser) and runs user-scoped reads.
// - service client: server-only admin work (profiles, slot RPC, inventory
//   adjustments). Created only when SUPABASE_SERVICE_ROLE_KEY is set, and
//   it must NEVER be sent to the frontend or committed.
const url = process.env.SUPABASE_URL
const anonKey = process.env.SUPABASE_ANON_KEY
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

export const supabaseConfigured = Boolean(url && anonKey)

export function anonClient() {
  if (!supabaseConfigured) throw new Error('Supabase is not configured: set SUPABASE_URL and SUPABASE_ANON_KEY')
  return createClient(url, anonKey)
}

export function serviceClient() {
  if (!url || !serviceKey) throw new Error('Supabase service key is not configured: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY')
  return createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })
}

// Table names (database/supabase/schema.sql)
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
