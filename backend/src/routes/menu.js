import { Router } from 'express'
import { anonClient, serviceClient, TABLES } from '../lib/supabase.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

// GET /api/v1/menu — public, available items only for students.
router.get('/', async (req, res, next) => {
  try {
    const { data, error } = await anonClient().from(TABLES.menuItems)
      .select('*').eq('is_available', true).order('popularity', { ascending: false })
    if (error) throw error
    return res.json(data)
  } catch (err) { return next(err) }
})

router.get('/:id', async (req, res, next) => {
  try {
    const { data, error } = await anonClient().from(TABLES.menuItems).select('*').eq('id', req.params.id).single()
    if (error) return res.status(404).json({ error: 'Menu item not found' })
    return res.json(data)
  } catch (err) { return next(err) }
})

// POST / PUT / DELETE /api/v1/menu — admin only.
router.post('/', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const { data, error } = await serviceClient().from(TABLES.menuItems).insert(req.body).select().single()
    if (error) return res.status(400).json({ error: error.message })
    return res.status(201).json(data)
  } catch (err) { return next(err) }
})

router.put('/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const { data, error } = await serviceClient().from(TABLES.menuItems).update(req.body).eq('id', req.params.id).select().single()
    if (error) return res.status(400).json({ error: error.message })
    return res.json(data)
  } catch (err) { return next(err) }
})

router.delete('/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const { error } = await serviceClient().from(TABLES.menuItems).delete().eq('id', req.params.id)
    if (error) return res.status(400).json({ error: error.message })
    return res.status(204).send()
  } catch (err) { return next(err) }
})

export default router
