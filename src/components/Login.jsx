import React, { useState } from 'react'
import { DEMO_USERS } from '../data/seed.js'
import { supabaseConfigured, supabaseUrl } from '../supabaseClient.js'

export default function Login({ role, onLogin, onBack }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [mode, setMode] = useState('login')
  const [error, setError] = useState('')
  const demo = DEMO_USERS.find((u) => u.role === role)

  function submit(e) {
    e.preventDefault()
    if (mode === 'register') {
      if (!name.trim() || !email.includes('@') || password.length < 6) { setError('Enter your name, a valid email and a password of 6+ characters.'); return }
      onLogin({ id: 'u-new', name: name.trim(), email, role: 'student', studentId: 'STU-2026-NEW' })
      return
    }
    const found = DEMO_USERS.find((u) => u.email === email.trim().toLowerCase() && u.password === password)
    if (!found) { setError('Demo login failed. Use one-tap demo login, or register as a student.'); return }
    onLogin(found)
  }

  return (
    <div className="card" style={{ maxWidth: 520, margin: '0 auto' }}>
      <button className="btn ghost small" onClick={onBack}>← Back</button>
      <h2>{mode === 'register' ? 'Student registration' : `Log in — ${role}`}</h2>
      <p className="muted">Demo sign-in (not production JWT/bcrypt). {supabaseConfigured ? `Supabase connected: ${supabaseUrl}` : 'Supabase not configured — running on seeded demo data. Set VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY in .env to connect.'}</p>
      {demo && (
        <div className="success">
          <strong>One-tap demo login:</strong> {demo.email} / demo1234
          <div style={{ marginTop: 8 }}><button className="btn" onClick={() => onLogin(demo)}>Log in as {role}</button></div>
        </div>
      )}
      {error && <div className="error">{error}</div>}
      <form onSubmit={submit} className="grid">
        {mode === 'register' && <input placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />}
        <input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="btn orange" type="submit">{mode === 'register' ? 'Register' : 'Log in'}</button>
      </form>
      <p style={{ marginTop: 12 }}>
        {mode === 'login'
          ? <span>New student? <a href="#register" onClick={(e) => { e.preventDefault(); setMode('register') }}>Register here</a> · <a href="#forgot" onClick={(e) => { e.preventDefault(); setError('Forgot password is a demo flow: use one-tap demo login.') }}>Forgot password?</a></span>
          : <span>Already have an account? <a href="#login" onClick={(e) => { e.preventDefault(); setMode('login') }}>Log in</a></span>}
      </p>
    </div>
  )
}
