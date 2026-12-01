import { Router } from 'express'
import { anonClient, serviceClient, TABLES } from '../lib/supabase.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { canTransition, nextToken } from '../lib/rules.js'

const router = Router()

// POST /api/v1/orders — student places an order. Capacity is reserved
// atomically via the Supabase reserve_slot() RPC (booked_count < capacity).
// If the slot is full the RPC reserves nothing and we refuse with SLOT_FULL
// plus the next free slot. Never trust a frontend capacity check alone.
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { items, pickupSlotId } = req.body || {}
    if (!Array.isArray(items) || !items.length) return res.status(400).json({ error: 'Cart is empty' })
    if (!pickupSlotId) return res.status(400).json({ error: 'Pick a pickup slot first' })
    const db = serviceClient()

    const { data: slot, error: slotErr } = await db.from(TABLES.pickupSlots).select('*').eq('id', pickupSlotId).single()
    if (slotErr || !slot) return res.status(400).json({ error: 'Pickup slot not found' })
    if (slot.booked_count >= slot.capacity) {
      const { data: next } = await db.from(TABLES.pickupSlots).select('*')
        .order('start_time', { ascending: true })
      const suggested = suggestNextSlot(next || [], pickupSlotId)
      return res.status(409).json({ error: 'SLOT_FULL', suggestedSlot: suggested || null })
    }

    // Atomic reserve: 0 rows reserved means the slot filled in between.
    const { data: reserved, error: rpcErr } = await db.rpc('reserve_slot', { p_slot_id: pickupSlotId })
    const reservedOk = Array.isArray(reserved) ? reserved.length > 0 : reserved === true
    if (rpcErr || !reservedOk) {
      const { data: next } = await db.from(TABLES.pickupSlots).select('*').order('start_time', { ascending: true })
      const suggested = suggestNextSlot(next || [], pickupSlotId)
      return res.status(409).json({ error: 'SLOT_FULL', suggestedSlot: suggested || null })
    }

    const subtotal = items.reduce((sum, i) => sum + Number(i.price || 0) * Number(i.quantity || i.qty || 1), 0)
    // Token must be unique in the DB: derive it from the highest existing
    // token instead of an in-memory counter (which restarts at QP-1042 on
    // every deploy and would collide with the unique token constraint).
    let token = 'QP-1042'
    const { data: last } = await db.from(TABLES.orders).select('token').order('created_at', { ascending: false }).limit(1)
    const lastNum = last && last[0] ? parseInt(String(last[0].token).replace(/^QP-/, ''), 10) : NaN
    if (Number.isFinite(lastNum)) token = `QP-${lastNum + 1}`
    else token = nextToken()
    const order = {
      token,
      student_id: req.user.id,
      student_name: req.user.name,
      items: items.map((i) => ({
        menuItemId: i.menuItemId || i.id, itemName: i.itemName || i.name,
        priceAtPurchase: Number(i.price || 0), quantity: Number(i.quantity || i.qty || 1)
      })),
      subtotal,
      total: subtotal,
      pickup_slot_id: pickupSlotId,
      slot_label: slotLabel(slot),
      status: 'PLACED',
      status_history: [{ status: 'PLACED', at: new Date().toISOString() }]
    }
    const { data, error } = await db.from(TABLES.orders).insert(order).select().single()
    if (error) {
      await db.rpc('release_slot', { p_slot_id: pickupSlotId }) // release on failure
      return res.status(400).json({ error: error.message })
    }
    return res.status(201).json(data)
  } catch (err) { return next(err) }
})

// Next free slot AFTER the full one in time order (1:15-1:30 after
// 1:00-1:15 fills), falling back to the earliest free slot.
function suggestNextSlot(slots, fullSlotId) {
  const idx = slots.findIndex((s) => s.id === fullSlotId)
  return slots.slice(idx + 1).find((s) => s.booked_count < s.capacity)
    || slots.find((s) => s.booked_count < s.capacity && s.id !== fullSlotId)
    || null
}

function slotLabel(slot) {
  return `${String(slot.start_time).slice(0, 5)}–${String(slot.end_time).slice(0, 5)}`
}

// GET /api/v1/orders/my-orders — the signed-in student's orders.
router.get('/my-orders', requireAuth, async (req, res, next) => {
  try {
    const { data, error } = await anonClient().from(TABLES.orders)
      .select('*').eq('student_id', req.user.id).order('created_at', { ascending: false })
    if (error) throw error
    return res.json(data)
  } catch (err) { return next(err) }
})

// GET /api/v1/orders/kitchen — kitchen + admin see all live orders.
router.get('/kitchen', requireAuth, requireRole('kitchen', 'admin'), async (req, res, next) => {
  try {
    const { data, error } = await anonClient().from(TABLES.orders)
      .select('*').order('created_at', { ascending: false }).limit(200)
    if (error) throw error
    return res.json(data)
  } catch (err) { return next(err) }
})

router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const { data, error } = await anonClient().from(TABLES.orders).select('*').eq('id', req.params.id).single()
    if (error) return res.status(404).json({ error: 'Order not found' })
    if (req.user.role === 'student' && data.student_id !== req.user.id) return res.status(403).json({ error: 'Not your order' })
    return res.json(data)
  } catch (err) { return next(err) }
})

// PATCH /api/v1/orders/:id/status — kitchen/admin only, valid transitions only.
router.patch('/:id/status', requireAuth, requireRole('kitchen', 'admin'), async (req, res, next) => {
  try {
    const { status } = req.body || {}
    const db = serviceClient()
    const { data: order, error } = await db.from(TABLES.orders).select('*').eq('id', req.params.id).single()
    if (error || !order) return res.status(404).json({ error: 'Order not found' })
    if (!canTransition(order.status, status)) {
      return res.status(400).json({ error: `Invalid transition: ${order.status} → ${status} is not allowed` })
    }
    const history = [...(order.status_history || []), { status, at: new Date().toISOString() }]
    const { data, error: updErr } = await db.from(TABLES.orders)
      .update({ status, status_history: history }).eq('id', req.params.id).select().single()
    if (updErr) return res.status(400).json({ error: updErr.message })
    return res.json(data)
  } catch (err) { return next(err) }
})

// POST /api/v1/orders/:id/cancel — student, only PLACED / ACCEPTED.
// Cancelling releases the slot capacity via release_slot().
router.post('/:id/cancel', requireAuth, async (req, res, next) => {
  try {
    const db = serviceClient()
    const { data: order, error } = await db.from(TABLES.orders).select('*').eq('id', req.params.id).single()
    if (error || !order) return res.status(404).json({ error: 'Order not found' })
    if (order.student_id !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'Not your order' })
    if (!['PLACED', 'ACCEPTED'].includes(order.status)) {
      return res.status(400).json({ error: 'Only PLACED / ACCEPTED orders can be cancelled' })
    }
    const history = [...(order.status_history || []), { status: 'CANCELLED', at: new Date().toISOString() }]
    const { data, error: updErr } = await db.from(TABLES.orders)
      .update({ status: 'CANCELLED', status_history: history }).eq('id', req.params.id).select().single()
    if (updErr) return res.status(400).json({ error: updErr.message })
    if (order.pickup_slot_id) await db.rpc('release_slot', { p_slot_id: order.pickup_slot_id })
    return res.json(data)
  } catch (err) { return next(err) }
})

export default router
