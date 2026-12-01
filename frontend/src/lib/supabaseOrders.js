// Supabase order persistence — every order a user places on the live site
// is stored in public.orders (see database/supabase/schema.sql).
//
// Flow (see App.jsx handlePlaceOrder):
//   1. reserve_slot(p_slot_id) — atomic, the ONLY safe capacity check.
//      Returns true only if booked_count < capacity.
//   2. Build the local order (same rules as lib/analytics.js placeOrder).
//   3. INSERT the order row into public.orders (token, items snapshot,
//      pickup_slot_id AND slot_label, status 'PLACED').
//   4. Kitchen status changes / cancellations UPDATE the same row and
//      release_slot() frees the capacity again.
//
// RLS on orders is demo-permissive (public read / insert / update), so the
// anon key can do all of this. When Supabase is NOT configured every
// helper below is a no-op and the app keeps working on seeded demo data.
import { supabase, supabaseConfigured, TABLES } from '../supabaseClient.js'

export const isSupabaseConfigured = () => supabaseConfigured

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Only a real Supabase Auth user id is a uuid and may go into the
// orders.student_id column. Demo users have ids like 'u-student' —
// inserting those would violate the uuid column, so they become null
// (student_name still identifies the order).
function toDbStudentId(user) {
  const id = user?.id
  return typeof id === 'string' && UUID_RE.test(id) ? id : null
}

// App order -> DB row. items is stored as a JSON snapshot:
// [{ menuItemId, itemName, priceAtPurchase, quantity }]
export function toDbOrder(order, user) {
  return {
    token: order.token,
    student_id: toDbStudentId(user),
    student_name: order.studentName || 'Demo Student',
    items: (order.items || []).map((i) => ({
      menuItemId: i.menuItemId,
      itemName: i.name,
      priceAtPurchase: i.price,
      quantity: i.qty
    })),
    subtotal: order.total,
    total: order.total,
    pickup_slot_id: order.slotId,
    slot_label: order.slotLabel,
    status: 'PLACED',
    status_history: order.history?.length
      ? order.history
      : [{ status: 'PLACED', at: order.createdAt || new Date().toISOString() }]
  }
}

// DB row -> app order shape (same shape as seed.js INITIAL_ORDERS).
export function fromDbOrder(row) {
  const items = (row.items || []).map((i) => ({
    menuItemId: i.menuItemId,
    name: i.itemName ?? i.name,
    price: i.priceAtPurchase ?? i.price,
    qty: i.quantity ?? i.qty
  }))
  return {
    id: row.id, // uuid from the DB; token is the human-facing identifier
    token: row.token,
    studentName: row.student_name || 'Demo Student',
    items,
    total: Number(row.total ?? row.subtotal ?? 0),
    slotId: row.pickup_slot_id,
    slotLabel: row.slot_label || '',
    status: row.status,
    createdAt: row.created_at,
    history: Array.isArray(row.status_history) && row.status_history.length
      ? row.status_history
      : [{ status: row.status, at: row.created_at }],
    savedToSupabase: true
  }
}

// Atomic slot reservation. Returns:
//   true  — slot booked in the DB (booked_count + 1)
//   false — slot already full in the DB
//   null  — Supabase not configured (caller falls back to the local check)
// Throws on RPC/network errors — the caller must decide whether to
// fall back to local-only ordering (we do: never block ordering on it).
export async function reserveSlot(slotId) {
  if (!supabase) return null
  const { data, error } = await supabase.rpc('reserve_slot', { p_slot_id: slotId })
  if (error) throw new Error(error.message)
  // reserve_slot() returns true only when the conditional UPDATE touched
  // a row; when the slot is full it returns NULL.
  return data === true
}

// Frees one unit of capacity again (order cancelled / local check refused
// after a successful reservation). Never throws.
export async function releaseSlot(slotId) {
  if (!supabase || !slotId) return
  const { error } = await supabase.rpc('release_slot', { p_slot_id: slotId })
  if (error) console.error('release_slot failed:', error.message)
}

// Insert one order row. Returns { saved: true, dbId } or
// { saved: false, reason } — the caller must surface failures to the user.
export async function saveOrderToSupabase(order, user) {
  if (!supabase) return { saved: false, reason: 'Supabase is not configured' }
  const { data, error } = await supabase
    .from(TABLES.orders)
    .insert(toDbOrder(order, user))
    .select('id')
    .single()
  if (error) return { saved: false, reason: error.message }
  return { saved: true, dbId: data?.id }
}

// Update status (+ append to status_history) for the row with this token.
// Returns true on success, false on failure (error already logged).
export async function updateOrderStatusInSupabase(token, newStatus) {
  if (!supabase || !token) return false
  const at = new Date().toISOString()
  let history = [{ status: newStatus, at }]
  try {
    const { data } = await supabase
      .from(TABLES.orders)
      .select('status_history')
      .eq('token', token)
      .maybeSingle()
    if (Array.isArray(data?.status_history)) history = [...data.status_history, { status: newStatus, at }]
  } catch (e) { /* keep the fresh single-entry history */ }
  const { error } = await supabase
    .from(TABLES.orders)
    .update({ status: newStatus, status_history: history })
    .eq('token', token)
  if (error) {
    console.error('update order status in Supabase failed:', error.message)
    return false
  }
  return true
}

// Today's orders, newest first. Returns null when Supabase is not
// configured; throws on fetch errors (caller falls back to seeded data).
export async function fetchOrdersFromSupabase() {
  if (!supabase) return null
  const startOfToday = new Date()
  startOfToday.setHours(0, 0, 0, 0)
  const { data, error } = await supabase
    .from(TABLES.orders)
    .select('*')
    .gte('created_at', startOfToday.toISOString())
    .order('created_at', { ascending: false })
    .limit(200)
  if (error) throw new Error(error.message)
  return (data || []).map(fromDbOrder)
}

// Current booked_count per slot, so the UI's capacity reflects real DB
// reservations (not just this browser session's seeded counts).
export async function fetchSlotsFromSupabase() {
  if (!supabase) return null
  const { data, error } = await supabase
    .from(TABLES.pickupSlots)
    .select('id, booked_count, status')
    .order('start_time', { ascending: true })
  if (error) throw new Error(error.message)
  return data || []
}
