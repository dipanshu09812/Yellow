// Business rules — shared by Student, Kitchen and Admin views.
// Slot capacity is enforced here (the order-creation path), never only in UI.

export const STATUS_FLOW = ['PLACED', 'ACCEPTED', 'PREPARING', 'READY', 'COLLECTED']

export const ALLOWED_TRANSITIONS = {
  PLACED: ['ACCEPTED', 'REJECTED', 'CANCELLED'],
  ACCEPTED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['READY'],
  READY: ['COLLECTED'],
  COLLECTED: [],
  CANCELLED: [],
  REJECTED: []
}

export function canTransition(from, to) {
  return (ALLOWED_TRANSITIONS[from] || []).includes(to)
}

export function nextStatus(status) {
  const i = STATUS_FLOW.indexOf(status)
  return i >= 0 && i < STATUS_FLOW.length - 1 ? STATUS_FLOW[i + 1] : null
}

// Returns { ok, order?, error?, suggestedSlot? } — mirrors the Supabase
// reserve_slot() behaviour in database/supabase/schema.sql (atomic conditional update).
export function placeOrder({ cart, slot, slots, orders, nextToken, studentName = 'Demo Student' }) {
  if (!cart.length) return { ok: false, error: 'Cart is empty.' }
  if (!slot) return { ok: false, error: 'Pick a pickup slot first.' }
  if (slot.booked >= slot.capacity) {
    // Suggest the next free slot AFTER the full one in time order (the
    // PRD demo expects 1:15-1:30 after 1:00-1:15 fills), falling back to
    // the earliest free slot if every later slot is full.
    const idx = slots.findIndex((s) => s.id === slot.id)
    const suggested = slots.slice(idx + 1).find((s) => s.booked < s.capacity)
      || slots.find((s) => s.booked < s.capacity && s.id !== slot.id)
    return { ok: false, error: 'SLOT_FULL', suggestedSlot: suggested || null }
  }
  const items = cart.map((c) => ({ menuItemId: c.id, name: c.name, price: c.price, qty: c.qty }))
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0)
  const order = {
    id: `o-${Date.now()}`,
    token: `QP-${nextToken}`,
    studentName,
    items,
    total,
    slotId: slot.id,
    slotLabel: slot.label,
    status: 'PLACED',
    createdAt: new Date().toISOString(),
    history: [{ status: 'PLACED', at: new Date().toISOString() }]
  }
  return { ok: true, order }
}

export function meterLevel(slot) {
  const u = slot.booked / slot.capacity
  if (u >= 0.85) return { label: 'High demand', cls: 'red' }
  if (u >= 0.55) return { label: 'Moderate demand', cls: 'yellow' }
  return { label: 'Low demand', cls: 'green' }
}

export function inr(n) {
  return '₹' + Number(n).toLocaleString('en-IN')
}
