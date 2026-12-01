import { createClient } from '@supabase/supabase-js'

// Supabase wiring. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in
// frontend/.env (see frontend/.env.example). When they are not set the app
// runs on seeded demo data in src/data/seed.js — no Supabase project is
// required to try it, but real sign-up / sign-in needs them.
const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabaseConfigured = Boolean(url && anonKey)
export const supabaseUrl = url || ''
export const supabase = supabaseConfigured ? createClient(url, anonKey) : null

// Table names in database/supabase/schema.sql — use these with supabase.from(...)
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

// --- Real Supabase Auth -------------------------------------------------
// Register form asks for ONLY name, email and password. New users are
// Students by default (role 'student' in user metadata + profiles row).
// Email confirmation is OFF in this Supabase project, so sign-up works
// immediately — no confirmation email is sent.

function toAppUser(authUser, fallbackName) {
  const meta = authUser?.user_metadata || {}
  return {
    id: authUser?.id,
    name: meta.name || fallbackName || authUser?.email || 'Student',
    email: authUser?.email,
    role: meta.role || 'student',
    studentId: meta.student_id || '',
    auth: true
  }
}

export async function realSignUp({ name, email, password }) {
  if (!supabase) throw new Error('Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in frontend/.env (or in Vercel env vars).')
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: { data: { name: name.trim(), role: 'student' } }
  })
  if (error) throw new Error(error.message)
  const user = data.user
  if (!user) throw new Error('Sign-up did not return a user. Please try logging in.')
  // Create the public.profiles row (id = auth user id). If RLS blocks it,
  // log and do NOT block sign-up — the Auth user already exists.
  try {
    const { error: profileError } = await supabase.from(TABLES.profiles).upsert({
      id: user.id, name: name.trim(), email: user.email, role: 'student', is_verified: true
    })
    if (profileError) console.error('profiles insert failed (non-fatal, sign-up still worked):', profileError.message)
  } catch (e) { console.error('profiles insert failed (non-fatal):', e.message) }
  return toAppUser(user, name.trim())
}

export async function realSignIn({ email, password }) {
  if (!supabase) throw new Error('Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in frontend/.env (or in Vercel env vars).')
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(), password
  })
  if (error) throw new Error(error.message)
  return toAppUser(data.user)
}

export async function realSignOut() {
  if (supabase) await supabase.auth.signOut()
}

export async function getCurrentUser() {
  if (!supabase) return null
  const { data } = await supabase.auth.getSession()
  return data?.session?.user ? toAppUser(data.session.user) : null
}

export function onAuthChange(cb) {
  if (!supabase) return () => {}
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    cb(session?.user ? toAppUser(session.user) : null)
  })
  return () => data.subscription.unsubscribe()
}
