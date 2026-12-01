import React, { useEffect, useState } from 'react'
import { DEMO_USERS } from '../data/seed.js'
import { realSignIn, realSignUp, supabaseConfigured, supabaseUrl } from '../supabaseClient.js'

// Dedicated auth page (separate view, not a modal).
// Step 1: choose a role — Student or Admin (Kitchen stays reachable via the
// demo login link below). Step 2: the form.
// Sign Up: name + email + password ONLY — no student ID, no role selection.
// Log In: email + password ONLY. New users register as Student by default.
// Real Supabase Auth is tried first when configured; the one-tap demo login
// is a clearly-labelled fallback when Supabase is not configured.
const ROLE_CHOICES = [
  { role: 'student', title: 'Student', desc: 'Order food, pick a slot, track your order live.' },
  { role: 'admin', title: 'Admin', desc: 'Manage the menu, slots, inventory and analytics.' },
]

export default function Login({ role: propRole, initialMode, onLogin, onBack }) {
  const [role, setRole] = useState(propRole || null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [mode, setMode] = useState(initialMode || 'login')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // When the parent opens this page for Login vs Sign Up, follow it.
  useEffect(() => { if (initialMode) setMode(initialMode) }, [initialMode])
  useEffect(() => { if (propRole) setRole(propRole) }, [propRole])

  const demo = role ? DEMO_USERS.find((u) => u.role === role) : null

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (!role) { setError('Choose Student or Admin first.'); return }
    if (mode === 'register') {
      if (!name.trim() || !email.includes('@') || password.length < 6) {
        setError('Enter your name, a valid email and a password of 6+ characters.')
        return
      }
      setBusy(true)
      try {
        if (supabaseConfigured) {
          const user = await realSignUp({ name: name.trim(), email, password })
          onLogin(user)
        } else {
          onLogin({ id: 'u-new', name: name.trim(), email, role: 'student', studentId: '' })
        }
      } catch (err) {
        setError(err.message || 'Sign-up failed. Please try again.')
      } finally { setBusy(false) }
      return
    }
    // Login — email + password only.
    setBusy(true)
    try {
      if (supabaseConfigured) {
        const user = await realSignIn({ email, password })
        onLogin(user)
      } else {
        const found = DEMO_USERS.find((u) => u.email === email.trim().toLowerCase() && u.password === password)
        if (!found) { setError('Demo login failed. Use one-tap demo login, or register as a student.'); return }
        onLogin(found)
      }
    } catch (err) {
      setError(err.message || 'Login failed. Check your email and password, or register first.')
    } finally { setBusy(false) }
  }

  return (
    <div className="card" style={{ maxWidth: 560, margin: '0 auto' }}>
      <button className="btn ghost small" onClick={onBack}>← Back to home</button>
      <h2>{mode === 'register' ? 'Create your account' : 'Welcome back'}</h2>
      <p className="muted">
        {supabaseConfigured
          ? `Real sign-in with Supabase Auth: ${supabaseUrl}. No confirmation email is sent.`
          : 'Supabase not configured — demo mode on seeded data. Set VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY in frontend/.env to enable real sign-up / sign-in.'}
      </p>

      {/* Step 1 — choose a role */}
      <p style={{ fontWeight: 700, marginBottom: 8 }}>Step 1 — I am a…</p>
      <div className="grid g2" role="group" aria-label="Choose your role">
        {ROLE_CHOICES.map((c) => (
          <button
            key={c.role}
            type="button"
            className={`slot ${role === c.role ? 'sel' : ''}`}
            onClick={() => { setRole(c.role); setError('') }}
            aria-pressed={role === c.role}
          >
            <strong>{c.title}</strong>
            <div className="muted" style={{ fontSize: 13 }}>{c.desc}</div>
          </button>
        ))}
      </div>
      <p className="muted" style={{ fontSize: 13, marginTop: 8 }}>
        Kitchen staff?{' '}
        <a href="#kitchen-demo" onClick={(e) => { e.preventDefault(); setRole('kitchen'); setError('') }}>
          Use the kitchen demo login
        </a>
      </p>

      {role && (
        <>
          {/* Mode tabs — Login / Sign Up */}
          <div style={{ display: 'flex', gap: 8, margin: '14px 0' }} role="tablist" aria-label="Login or sign up">
            <button type="button" className={`btn small ${mode === 'login' ? '' : 'ghost'}`} role="tab" aria-selected={mode === 'login'} onClick={() => setMode('login')}>Log In</button>
            <button type="button" className={`btn small ${mode === 'register' ? 'orange' : 'ghost'}`} role="tab" aria-selected={mode === 'register'} onClick={() => setMode('register')}>Sign Up</button>
          </div>

          <p style={{ fontWeight: 700, marginBottom: 8 }}>
            Step 2 — {mode === 'register' ? `Sign up as ${role}` : `Log in as ${role}`}
          </p>

          {demo && (
            <div className="success">
              <strong>Demo login (for a quick look):</strong> {demo.email} / demo1234
              <div style={{ marginTop: 8 }}><button className="btn" type="button" onClick={() => onLogin(demo)}>Log in as {role} (demo)</button></div>
            </div>
          )}
          {error && <div className="error">{error}</div>}
          <form onSubmit={submit} className="grid">
            {mode === 'register' && <input placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" aria-label="Full name" />}
            <input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" aria-label="Email" />
            <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} aria-label="Password" />
            <button className="btn orange" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'register' ? 'Sign Up' : 'Log In'}</button>
          </form>
          <p style={{ marginTop: 12 }}>
            {mode === 'login'
              ? <span>New here? <a href="#register" onClick={(e) => { e.preventDefault(); setMode('register') }}>Sign up</a> — just name, email and password.</span>
              : <span>Already have an account? <a href="#login" onClick={(e) => { e.preventDefault(); setMode('login') }}>Log in</a></span>}
          </p>
        </>
      )}
      {!role && <p className="muted">Choose Student or Admin above to continue.</p>}
    </div>
  )
}
