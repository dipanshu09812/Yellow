import { Router } from 'express'
import { anonClient, serviceClient, TABLES } from '../lib/supabase.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

// GET /api/v1/inventory — kitchen + admin.
router.get('/', requireAuth, requireRole('kitchen', 'admin'), async (req, res, next) => {
  try {
    const { data, error } = await anonClient().from(TABLES.inventory).select('*')
    if (error) throw error
    return res.json(data)
  } catch (err) { return next(err) }
})

// GET /api/v1/inventory/alerts — items at or below their reorder threshold.
router.get('/alerts', requireAuth, requireRole('kitchen', 'admin'), async (req, res, next) => {
  try {
    const { data, error } = await anonClient().from(TABLES.inventory).select('*')
    if (error) throw error
    return res.json((data || []).filter((i) => i.available_quantity <= i.reorder_threshold))
  } catch (err) { return next(err) }
})

router.post('/', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const { data, error } = await serviceClient().from(TABLES.inventory).insert(req.body).select().single()
    if (error) return res.status(400).json({ error: error.message })
    return res.status(201).json(data)
  } catch (err) { return next(err) }
})

router.patch('/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const { data, error } = await serviceClient().from(TABLES.inventory)
      .update({ ...req.body, updated_at: new Date().toISOString() }).eq('id', req.params.id).select().single()
    if (error) return res.status(400).json({ error: error.message })
    return res.json(data)
  } catch (err) { return next(err) }
})

export default router
