import React, { useEffect, useMemo, useState } from 'react'
import Landing from './components/Landing.jsx'
import Login from './components/Login.jsx'
import StudentView from './components/StudentView.jsx'
import KitchenView from './components/KitchenView.jsx'
import AdminView from './components/AdminView.jsx'
import { DEMO_USERS, INITIAL_ORDERS, INITIAL_SLOTS, MENU_ITEMS } from './data/seed.js'
import { canTransition, placeOrder } from './lib/analytics.js'
import { fetchOrdersFromSupabase, fetchSlotsFromSupabase, releaseSlot, reserveSlot, saveOrderToSupabase, updateOrderStatusInSupabase } from './lib/supabaseOrders.js'
import { getCurrentUser, onAuthChange, realSignOut, supabaseConfigured } from './supabaseClient.js'

export default function App() {
  const [view, setView] = useState('landing') // landing | login | student | kitchen | admin
  const [loginRole, setLoginRole] = useState('student')
  const [loginMode, setLoginMode] = useState('login') // login | register
  const [user, setUser] = useState(null)
  const [menu, setMenu] = useState(MENU_ITEMS)
  const [slots, setSlots] = useState(INITIAL_SLOTS)
  const [orders, setOrders] = useState(INITIAL_ORDERS)
  const [cart, setCart] = useState([{ ...MENU_ITEMS[0], qty: 1 }])
  const [lastResult, setLastResult] = useState(null)
  const [nextToken, setNextToken] = useState(1042)
  const [notice, setNotice] = useState('')
  const [users, setUsers] = useState(DEMO_USERS)

  // Active order is per-user: a student only ever sees their own live order.
  const activeOrder = useMemo(() => orders.find((o) => o.studentName === user?.name && ['PLACED', 'ACCEPTED', 'PREPARING', 'READY'].includes(o.status)), [orders, user])

  // Restore a real Supabase session on load, and keep it in sync.
  // Landing-first: restoring a session must NOT redirect away from the
  // landing page. Logged-in users stay on landing and get a
  // "Go to dashboard" button; only sign-in / sign-up redirect to a dashboard.
  useEffect(() => {
    let unsub = () => {}
    getCurrentUser().then((u) => { if (u) setUser(u) }).catch(() => {})
    unsub = onAuthChange((u) => { if (!u) setUser(null) })
    return unsub
  }, [])

  // Load today's real orders + live slot counts from Supabase (when
  // configured) and merge them into the seeded demo data. Seeded data
  // stays as the fallback when Supabase is absent or the fetch fails.
  // Runs on app load and again after sign-in, so a returning student
  // sees the orders they placed earlier.
  async function loadSupabaseData() {
    if (!supabaseConfigured) return
    try {
      const [dbOrders, dbSlots] = await Promise.all([
        fetchOrdersFromSupabase().catch((e) => { console.error('load orders from Supabase failed:', e.message); return null }),
        fetchSlotsFromSupabase().catch((e) => { console.error('load slots from Supabase failed:', e.message); return null })
      ])
      if (dbSlots) {
        setSlots((prev) => prev.map((s) => {
          const row = dbSlots.find((r) => r.id === s.id)
          return row ? { ...s, booked: row.booked_count } : s
        }))
      }
      if (dbOrders?.length) {
        setOrders((prev) => {
          const tokens = new Set(prev.map((o) => o.token))
          const fresh = dbOrders.filter((o) => !tokens.has(o.token))
          return [...fresh, ...prev]
        })
        // Keep tokens unique: continue past the highest token already
        // stored in Supabase (token is UNIQUE in the orders table).
        const maxToken = Math.max(1041, ...dbOrders.map((o) => parseInt(String(o.token).replace('QP-', ''), 10) || 0))
        setNextToken(maxToken + 1)
      }
    } catch (e) { console.error('load Supabase data failed:', e.message) }
  }

  useEffect(() => { loadSupabaseData() }, [])

  function goDashboard() {
    if (!user) { goLogin('student'); return }
    setView(user.role === 'kitchen' ? 'kitchen' : user.role === 'admin' ? 'admin' : 'student')
  }

  function goLogin(role) { setLoginRole(role); setLoginMode('login'); setView('login') }
  // Dedicated auth page, opened in Sign Up mode (name / email / password only).
  function goRegister(role) { setLoginRole(role); setLoginMode('register'); setView('login') }
  function handleLogin(u) {
    setUser(u)
    setView(u.role === 'kitchen' ? 'kitchen' : u.role === 'admin' ? 'admin' : 'student')
    setNotice(`Signed in as ${u.name} (${u.role}). ${u.auth ? 'Real Supabase Auth.' : supabaseConfigured ? 'Supabase connected.' : 'Demo mode — Supabase not configured.'}`)
    loadSupabaseData()
  }
  async function logout() {
    await realSignOut().catch(() => {})
    setUser(null); setCart([]); setLastResult(null); setView('landing')
  }

  // Every order is stored in Supabase (public.orders) with its pickup
  // slot — the local order is created first so the UI responds instantly,
  // then the row is inserted. If the insert fails the user is told
  // plainly instead of silently pretending it saved.
  async function handlePlaceOrder(slotId) {
    const slot = slots.find((s) => s.id === slotId)
    if (!slot) { setLastResult({ ok: false, error: 'Pick a pickup slot first.' }); return }

    // 1. Atomic DB reservation first (Supabase only). False = slot full
    //    in the DB -> refuse + suggest the next free slot, as before.
    //    RPC/network errors fall through to the local check so ordering
    //    is never blocked by a Supabase hiccup.
    if (supabaseConfigured) {
      let reserved = null
      try { reserved = await reserveSlot(slot.id) }
      catch (e) { console.error('reserve_slot failed, using local capacity check:', e.message) }
      if (reserved === false) {
        const idx = slots.findIndex((s) => s.id === slot.id)
        const suggested = slots.slice(idx + 1).find((s) => s.booked < s.capacity)
          || slots.find((s) => s.booked < s.capacity && s.id !== slot.id)
        setLastResult({ ok: false, error: 'SLOT_FULL', suggestedSlot: suggested || null })
        return
      }
    }

    // 2. Local order (same rules as before).
    const result = placeOrder({ cart, slot, slots, orders, nextToken, studentName: user?.name || 'Demo Student' })
    if (!result.ok) {
      // Local check refused (e.g. the demo "fill slot" button) after a
      // successful DB reservation — undo the reservation.
      if (supabaseConfigured) releaseSlot(slot.id)
      setLastResult(result)
      return
    }
    const order = { ...result.order, savedToSupabase: false }
    setOrders([order, ...orders])
    setSlots(slots.map((s) => s.id === slot.id ? { ...s, booked: s.booked + 1 } : s))
    setMenu(menu.map((m) => {
      const line = cart.find((c) => c.id === m.id)
      return line ? { ...m, stock: Math.max(0, m.stock - line.qty) } : m
    }))
    setNextToken(nextToken + 1)
    setCart([])

    // 3. Persist to Supabase.
    if (!supabaseConfigured) { setLastResult({ ...result, order }); return }
    const saved = await saveOrderToSupabase(order, user)
    if (saved.saved) {
      setOrders((prev) => prev.map((o) => o.token === order.token ? { ...o, savedToSupabase: true } : o))
      setLastResult({ ...result, order, supabaseSaved: true })
    } else {
      console.error('order NOT saved to Supabase:', saved.reason)
      setLastResult({ ...result, order, supabaseSaved: false })
      setNotice(`Order ${order.token} was placed, but it could NOT be saved to Supabase (${saved.reason}). Your order is only on this device — please show your token ${order.token} at the counter.`)
    }
  }

  function handleStatusChange(orderId, to) {
    const order = orders.find((o) => o.id === orderId)
    if (!order) return
    if (!canTransition(order.status, to)) {
      setNotice(`Invalid transition blocked: ${order.status} → ${to} is not allowed.`)
      return
    }
    const now = new Date().toISOString()
    setOrders(orders.map((o) => o.id === orderId ? { ...o, status: to, history: [...o.history, { status: to, at: now }] } : o))
    setNotice(`${order.token} moved to ${to}.`)
    if (supabaseConfigured && order.savedToSupabase) updateOrderStatusInSupabase(order.token, to)
  }

  function handleCancelOrder(orderId) {
    const order = orders.find((o) => o.id === orderId)
    if (!order || !['PLACED', 'ACCEPTED'].includes(order.status)) { setNotice('Only PLACED / ACCEPTED orders can be cancelled.'); return }
    setOrders(orders.map((o) => o.id === orderId ? { ...o, status: 'CANCELLED', history: [...o.history, { status: 'CANCELLED', at: new Date().toISOString() }] } : o))
    setSlots(slots.map((s) => s.id === order.slotId ? { ...s, booked: Math.max(0, s.booked - 1) } : s))
    setNotice(`${order.token} cancelled — slot capacity released.`)
    if (supabaseConfigured && order.savedToSupabase) {
      releaseSlot(order.slotId)
      updateOrderStatusInSupabase(order.token, 'CANCELLED')
    }
  }

  // Demo helper for the mandatory scenario: fill 1:00–1:15 PM to 30/30.
  function handleFillSlot() {
    setSlots(slots.map((s) => s.id === 'slot-1300' ? { ...s, booked: s.capacity } : s))
    setLastResult(null)
    setNotice('Demo: 1:00–1:15 PM slot is now 30/30 FULL. Try placing an order on it — it will be refused and 1:15–1:30 PM will be suggested.')
  }

  return (
    <div>
      {/* The premium landing page has its own navbar/footer, so the legacy
          topbar is hidden on the landing view to avoid a double header. */}
      {view !== 'landing' && (
        <header className="topbar">
          <div className="brand">Queue<span>Pulse</span></div>
          <nav>
            <button className={`navbtn ${view === 'landing' ? 'active' : ''}`} onClick={() => setView('landing')}>Home</button>
            {user && <button className="navbtn" onClick={goDashboard}>Go to dashboard</button>}
            {!user && <button className="navbtn" onClick={() => goLogin('student')}>Log in</button>}
            {user && <button className="navbtn" onClick={logout}>Log out ({user.name})</button>}
          </nav>
        </header>
      )}
      <main className={view === 'landing' ? 'pl-main' : 'wrap'}>
        {notice && <div className="success" role="status">{notice} <button className="btn ghost small" style={{ float: 'right' }} onClick={() => setNotice('')}>Dismiss</button></div>}
        {view === 'landing' && <Landing onLogin={goLogin} onRegister={goRegister} slots={slots} user={user} onGoDashboard={goDashboard} />}
        {view === 'login' && <Login role={loginRole} initialMode={loginMode} onLogin={handleLogin} onBack={() => setView('landing')} />}
        {view === 'student' && user && (
          <StudentView user={user} menu={menu} slots={slots} orders={orders} cart={cart} setCart={setCart}
            onPlaceOrder={handlePlaceOrder} onCancelOrder={handleCancelOrder} onFillSlot={handleFillSlot}
            lastResult={lastResult} activeOrder={activeOrder} onRate={(id, stars) => {
              setOrders(orders.map((o) => o.id === id ? { ...o, rating: stars } : o))
              setNotice(`Thanks — ${stars}★ recorded for that order.`)
            }} />
        )}
        {view === 'kitchen' && user && (
          <KitchenView orders={orders} slots={slots} onStatusChange={handleStatusChange} onVerifyToken={(id) => handleStatusChange(id, 'COLLECTED')} />
        )}
        {view === 'admin' && user && (
          <AdminView menu={menu} setMenu={setMenu} slots={slots} setSlots={setSlots} orders={orders} users={users} setUsers={setUsers} />
        )}
        {(view === 'student' || view === 'kitchen' || view === 'admin') && !user && (
          <div className="card"><p>Please log in first.</p><button className="btn" onClick={() => goLogin('student')}>Log in</button></div>
        )}
        {view !== 'landing' && (
          <footer className="muted" style={{ marginTop: 24 }}>
            QueuePulse 1.0 · React + Vite + Supabase (Postgres) · {supabaseConfigured ? 'Supabase connected' : 'Demo mode — seeded data, no Supabase required'} · All demo data is fictional.
          </footer>
        )}
      </main>
    </div>
  )
}
