import React, { useState } from 'react'
import { DEMO_USERS } from '../data/seed.js'
import { realSignIn, realSignUp, supabaseConfigured, supabaseUrl } from '../supabaseClient.js'

// Login: email + password only.
// Register: name + email + password ONLY — no student ID, no role selection.
// New users register as Student by default. Real Supabase Auth is tried
// first when configured; the one-tap demo login is a clearly-labelled
// fallback when Supabase is not configured (or for a quick demo).
export default function Login({ role, onLogin, onBack }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [mode, setMode] = useState('login')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const demo = DEMO_USERS.find((u) => u.role === role)

  async function submit(e) {
    e.preventDefault()
    setError('')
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
        // Demo-role logins (kitchen/admin) only exist as demo accounts;
        // a real Supabase user is always a student unless their metadata says otherwise.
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
    <div className="card" style={{ maxWidth: 520, margin: '0 auto' }}>
      <button className="btn ghost small" onClick={onBack}>← Back</button>
      <h2>{mode === 'register' ? 'Student registration' : `Log in — ${role}`}</h2>
      <p className="muted">
        {supabaseConfigured
          ? `Real sign-in with Supabase Auth: ${supabaseUrl}. No confirmation email is sent.`
          : 'Supabase not configured — demo mode on seeded data. Set VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY in frontend/.env to enable real sign-up / sign-in.'}
      </p>
      {demo && (
        <div className="success">
          <strong>Demo login (for a quick look):</strong> {demo.email} / demo1234
          <div style={{ marginTop: 8 }}><button className="btn" onClick={() => onLogin(demo)}>Log in as {role} (demo)</button></div>
        </div>
      )}
      {error && <div className="error">{error}</div>}
      <form onSubmit={submit} className="grid">
        {mode === 'register' && <input placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />}
        <input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} />
        <button className="btn orange" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'register' ? 'Register' : 'Log in'}</button>
      </form>
      <p style={{ marginTop: 12 }}>
        {mode === 'login'
          ? <span>New student? <a href="#register" onClick={(e) => { e.preventDefault(); setMode('register') }}>Register here</a> — just name, email and password.</span>
          : <span>Already have an account? <a href="#login" onClick={(e) => { e.preventDefault(); setMode('login') }}>Log in</a></span>}
      </p>
    </div>
  )
}
