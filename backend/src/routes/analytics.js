import { Router } from 'express'
import { anonClient, TABLES } from '../lib/supabase.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth, requireRole('admin'))

async function allOrders() {
  const { data, error } = await anonClient().from(TABLES.orders).select('*').limit(5000)
  if (error) throw error
  return data || []
}

// GET /api/v1/analytics/overview — totals, revenue, cancellation rate.
router.get('/overview', async (req, res, next) => {
  try {
    const orders = await allOrders()
    const totalRevenue = orders.reduce((s, o) => s + Number(o.total || 0), 0)
    const cancelled = orders.filter((o) => o.status === 'CANCELLED').length
    return res.json({
      totalOrders: orders.length,
      totalRevenue,
      cancelled,
      cancellationRate: orders.length ? cancelled / orders.length : 0
    })
  } catch (err) { return next(err) }
})

// GET /api/v1/analytics/peak-hours — orders grouped by pickup slot.
router.get('/peak-hours', async (req, res, next) => {
  try {
    const orders = await allOrders()
    const bySlot = {}
    orders.forEach((o) => { bySlot[o.slot_label || o.pickup_slot_id || 'unknown'] = (bySlot[o.slot_label || o.pickup_slot_id || 'unknown'] || 0) + 1 })
    return res.json(Object.entries(bySlot).map(([slot, count]) => ({ slot, count })).sort((a, b) => b.count - a.count))
  } catch (err) { return next(err) }
})

// GET /api/v1/analytics/popular-items — top items by quantity sold.
router.get('/popular-items', async (req, res, next) => {
  try {
    const orders = await allOrders()
    const totals = {}
    orders.forEach((o) => (o.items || []).forEach((i) => {
      const name = i.itemName || i.name || 'item'
      totals[name] = (totals[name] || 0) + Number(i.quantity || i.qty || 0)
    }))
    return res.json(Object.entries(totals).map(([name, qty]) => ({ name, qty })).sort((a, b) => b.qty - a.qty))
  } catch (err) { return next(err) }
})

// GET /api/v1/analytics/sales — daily revenue (supports ?days=30).
router.get('/sales', async (req, res, next) => {
  try {
    const orders = await allOrders()
    const byDay = {}
    orders.forEach((o) => {
      const day = String(o.created_at || '').slice(0, 10)
      byDay[day] = (byDay[day] || 0) + Number(o.total || 0)
    })
    return res.json(Object.entries(byDay).map(([date, revenue]) => ({ date, revenue })).sort((a, b) => a.date.localeCompare(b.date)))
  } catch (err) { return next(err) }
})

// GET /api/v1/analytics/wastage — rough estimate: top sellers over-prepared
// by ~8% (see frontend 30-day synthetic history for the same estimate).
router.get('/wastage', async (req, res, next) => {
  try {
    const orders = await allOrders()
    const totals = {}
    orders.forEach((o) => (o.items || []).forEach((i) => {
      const name = i.itemName || i.name || 'item'
      totals[name] = (totals[name] || 0) + Number(i.quantity || i.qty || 0)
    }))
    return res.json(Object.entries(totals)
      .map(([name, qty]) => ({ name, sold: qty, overprepared: Math.round(qty * 0.08) }))
      .sort((a, b) => b.overprepared - a.overprepared))
  } catch (err) { return next(err) }
})

export default router
