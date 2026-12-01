import { Router } from 'express'
import { anonClient, serviceClient, supabaseConfigured, TABLES } from '../lib/supabase.js'

const router = Router()

// POST /api/v1/auth/register — name, email, password ONLY (no student ID,
// no role selection). New users are Students by default. Email confirmation
// is OFF in this Supabase project, so sign-up works immediately.
router.post('/register', async (req, res, next) => {
  try {
    if (!supabaseConfigured) return res.status(503).json({ error: 'Supabase is not configured on the server' })
    const { name, email, password } = req.body || {}
    if (!name?.trim() || !email?.includes('@') || !password || password.length < 6) {
      return res.status(400).json({ error: 'Name, a valid email and a password of 6+ characters are required' })
    }
    const { data, error } = await anonClient().auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: { data: { name: name.trim(), role: 'student' } }
    })
    if (error) return res.status(400).json({ error: error.message })
    const user = data.user
    // Create the public.profiles row (id = auth user id). If RLS blocks it,
    // log and do not fail sign-up — the user is still created in Auth.
    if (user) {
      try {
        await serviceClient().from(TABLES.profiles).upsert({
          id: user.id, name: name.trim(), email: user.email, role: 'student', is_verified: true
        })
      } catch (e) { console.error('profiles upsert failed (non-fatal):', e.message) }
    }
    return res.status(201).json({
      user: user ? { id: user.id, email: user.email, name: name.trim(), role: 'student' } : null,
      session: data.session || null
    })
  } catch (err) { return next(err) }
})

// POST /api/v1/auth/login — email + password only.
router.post('/login', async (req, res, next) => {
  try {
    if (!supabaseConfigured) return res.status(503).json({ error: 'Supabase is not configured on the server' })
    const { email, password } = req.body || {}
    if (!email?.includes('@') || !password) return res.status(400).json({ error: 'Email and password are required' })
    const { data, error } = await anonClient().auth.signInWithPassword({ email: email.trim().toLowerCase(), password })
    if (error) return res.status(401).json({ error: error.message })
    return res.json({ user: data.user, session: data.session })
  } catch (err) { return next(err) }
})

// GET /api/v1/auth/me — needs Bearer token (see middleware/auth.js)
router.get('/me', async (req, res, next) => {
  try {
    const header = req.headers.authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : null
    if (!token) return res.status(401).json({ error: 'Missing Authorization Bearer token' })
    const { data, error } = await anonClient().auth.getUser(token)
    if (error || !data?.user) return res.status(401).json({ error: 'Invalid or expired token' })
    return res.json({ user: data.user })
  } catch (err) { return next(err) }
})

export default router
