import { Router } from 'express'
import { anonClient, serviceClient, TABLES } from '../lib/supabase.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

// GET /api/v1/forecast/daily — tomorrow's predicted quantities.
router.get('/daily', async (req, res, next) => {
  try {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10)
    const { data, error } = await anonClient().from(TABLES.forecasts)
      .select('*').eq('forecast_date', tomorrow)
    if (error) throw error
    return res.json(data)
  } catch (err) { return next(err) }
})

router.get('/items', async (req, res, next) => {
  try {
    const { data, error } = await anonClient().from(TABLES.forecasts)
      .select('*').order('predicted_quantity', { ascending: false }).limit(50)
    if (error) throw error
    return res.json(data)
  } catch (err) { return next(err) }
})

// POST /api/v1/forecast/generate — admin only. Recomputes tomorrow's
// forecast from the 30-day average in the orders table (statistical
// forecasting for the MVP, per the PRD).
router.post('/generate', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const { data: orders, error } = await anonClient().from(TABLES.orders).select('items').limit(5000)
    if (error) throw error
    const totals = {}
    ;(orders || []).forEach((o) => (o.items || []).forEach((i) => {
      const id = i.menuItemId || i.id
      if (id) totals[id] = (totals[id] || 0) + Number(i.quantity || i.qty || 0)
    }))
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10)
    const rows = Object.entries(totals).map(([item_id, qty]) => ({
      forecast_date: tomorrow, item_id,
      predicted_quantity: Math.round(qty / 30) || 0, confidence: 80
    }))
    if (rows.length) {
      const { error: insErr } = await serviceClient().from(TABLES.forecasts).insert(rows)
      if (insErr) return res.status(400).json({ error: insErr.message })
    }
    return res.status(201).json({ forecast_date: tomorrow, rows })
  } catch (err) { return next(err) }
})

export default router
