import { anonClient } from '../lib/supabase.js'

// Require a Supabase Auth JWT in the Authorization header:
//   Authorization: Bearer <access_token from supabase.auth.signIn>
// Verifies the token with Supabase and attaches req.user
// ({ id, email, role, name }). No token = 401. Bad token = 401.
export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : null
    if (!token) return res.status(401).json({ error: 'Missing Authorization Bearer token' })
    const { data, error } = await anonClient().auth.getUser(token)
    if (error || !data?.user) return res.status(401).json({ error: 'Invalid or expired token' })
    const u = data.user
    req.user = {
      id: u.id,
      email: u.email,
      name: u.user_metadata?.name || u.email,
      role: u.user_metadata?.role || 'student'
    }
    return next()
  } catch (err) {
    return next(err)
  }
}

// Role guard — use after requireAuth, e.g. requireRole('kitchen', 'admin')
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Not signed in' })
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: `Requires role: ${roles.join(' or ')}` })
    }
    return next()
  }
}
