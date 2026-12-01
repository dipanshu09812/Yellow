import { Router } from 'express'
import { anonClient, serviceClient, TABLES } from '../lib/supabase.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

// GET /api/v1/slots — all slots for today, with booked/capacity.
router.get('/', async (req, res, next) => {
  try {
    const { data, error } = await anonClient().from(TABLES.pickupSlots)
      .select('*').order('start_time', { ascending: true })
    if (error) throw error
    return res.json(data)
  } catch (err) { return next(err) }
})

// GET /api/v1/slots/availability — only slots that still have space.
router.get('/availability', async (req, res, next) => {
  try {
    const { data, error } = await anonClient().from(TABLES.pickupSlots)
      .select('*').order('start_time', { ascending: true })
    if (error) throw error
    return res.json((data || []).filter((s) => s.booked_count < s.capacity))
  } catch (err) { return next(err) }
})

// POST / PUT / DELETE /api/v1/slots — admin only.
router.post('/', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const { data, error } = await serviceClient().from(TABLES.pickupSlots).insert(req.body).select().single()
    if (error) return res.status(400).json({ error: error.message })
    return res.status(201).json(data)
  } catch (err) { return next(err) }
})

router.put('/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const { data, error } = await serviceClient().from(TABLES.pickupSlots).update(req.body).eq('id', req.params.id).select().single()
    if (error) return res.status(400).json({ error: error.message })
    return res.json(data)
  } catch (err) { return next(err) }
})

router.delete('/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const { error } = await serviceClient().from(TABLES.pickupSlots).delete().eq('id', req.params.id)
    if (error) return res.status(400).json({ error: error.message })
    return res.status(204).send()
  } catch (err) { return next(err) }
})

export default router
