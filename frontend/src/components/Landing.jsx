import React from 'react'
import { COOK_AHEAD, FORECAST_TOMORROW, MENU_ITEMS, INITIAL_SLOTS } from '../data/seed.js'
import { meterLevel } from '../lib/analytics.js'

const FEATURES = [
  {
    icon: '🕐', title: 'Smart Slot Allocation',
    desc: 'Pickup slots are assigned by kitchen capacity, not first-come chaos. A slot only takes as many orders as the kitchen can cook.',
    example: '1:00–1:15 PM: capacity 30, booked 30 — the 31st order is refused and 1:15–1:30 PM is suggested automatically.'
  },
  {
    icon: '📊', title: 'Live Queue Meter',
    desc: 'See the current crowd and pickup workload at a glance, before you order — green for calm, yellow for busy, red for packed.',
    example: 'Green: low demand · Yellow: moderate · Red: high demand. Pick the quieter slot and skip the queue.'
  },
  {
    icon: '🤖', title: 'AI Kitchen Forecast',
    desc: '30 days of order history predict tomorrow’s demand: the most popular items, peak 15-minute periods and expected quantities.',
    example: 'Tomorrow’s lunch: Samosa 120, Burger 75, Sandwich 60, Cold Coffee 90.'
  },
  {
    icon: '🍳', title: 'Cook-Ahead Intelligence',
    desc: 'The kitchen dashboard recommends what to prepare before orders arrive, from historical demand, current orders and stock.',
    example: '“Between 1:00 and 1:15 PM, about 35 samosas may be ordered. Prepare 25 in advance.”'
  },
  {
    icon: '🎫', title: 'Digital Pickup Token',
    desc: 'Every confirmed order gets a unique token. Show it at the pickup counter — kitchen staff verify it before marking the order collected.',
    example: 'Your token: QP-1042. No token, no handover — no mix-ups at the counter.'
  },
  {
    icon: '♻️', title: 'Food Waste Intelligence',
    desc: 'Prepared vs sold vs remaining, item by item — so the canteen stops overcooking what never sells.',
    example: 'Items consistently overprepared by ~8% are flagged in the Admin waste report.'
  }
]

const ROLES = [
  { icon: '🎓', role: 'Student', title: 'Order in 3 taps', desc: 'Browse the live menu, pick a slot, get your token — then track your order live until it is ready.', cta: 'Order as Student' },
  { icon: '👨‍🍳', role: 'Kitchen', title: 'Cook to demand', desc: 'Incoming orders grouped by pickup slot, live status flow, cook-ahead quantities and low-stock alerts.', cta: 'Kitchen Dashboard' },
  { icon: '📈', role: 'Admin', title: 'Run the canteen on data', desc: 'Menu, slots, users and inventory management, plus 30-day analytics, peak slots and demand forecasts.', cta: 'Admin Dashboard' }
]

export default function Landing({ onLogin, slots, user, onGoDashboard }) {
  const live = slots || INITIAL_SLOTS
  const busiest = [...live].sort((a, b) => b.booked / b.capacity - a.booked / a.capacity)[0]
  const m = meterLevel(busiest)
  const bookedTotal = live.reduce((s, x) => s + x.booked, 0)
  const capacityTotal = live.reduce((s, x) => s + x.capacity, 0)
  const workloadPct = capacityTotal ? Math.round((bookedTotal / capacityTotal) * 100) : 0
  const calmest = [...live].sort((a, b) => (a.booked / a.capacity) - (b.booked / b.capacity))[0]
  const top = [...MENU_ITEMS].sort((a, b) => b.popularity - a.popularity).slice(0, 3)
  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <p className="live-head" style={{ color: '#fff' }}><span className="live-dot" /> CANTEEN LIVE <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0, opacity: 0.85 }}>· Smart Campus Canteen Management</span></p>
        <h1>QueuePulse — skip the queue, not lunch.</h1>
        <p>Order ahead, pick a pickup slot, get a token, collect when it is ready. The kitchen cooks to demand, not guesswork — so 400 students at lunch never means a 20-minute queue.</p>
        <p><span className={`dot ${m.cls}`}></span>Live right now: <strong>{m.label}</strong> — busiest slot {busiest.label} ({busiest.booked}/{busiest.capacity}) · calmest slot {calmest.label}</p>
        <div className="hero-stats">
          <div><div className="muted" style={{ color: '#cbd5e1' }}>Orders today</div><strong style={{ fontSize: 22 }}>{bookedTotal}</strong></div>
          <div><div className="muted" style={{ color: '#cbd5e1' }}>Kitchen workload</div><strong style={{ fontSize: 22 }}>{workloadPct}%</strong></div>
          <div><div className="muted" style={{ color: '#cbd5e1' }}>Slots booked</div><strong style={{ fontSize: 22 }}>{bookedTotal}/{capacityTotal}</strong></div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
          {user ? (
            <>
              <button className="btn orange" onClick={onGoDashboard}>Go to dashboard — {user.name}</button>
              <button className="btn ghost" onClick={() => onLogin('student')}>Switch account</button>
            </>
          ) : (
            <>
              <button className="btn orange" onClick={() => onLogin('student')}>Order as Student</button>
              <button className="btn ghost" onClick={() => onLogin('kitchen')}>Kitchen Dashboard</button>
              <button className="btn ghost" onClick={() => onLogin('admin')}>Admin Dashboard</button>
            </>
          )}
        </div>
        {!user && <p style={{ marginTop: 10, opacity: 0.85 }}>New here? Sign up takes 30 seconds — just your name, email and password.</p>}
      </section>

      {/* Features */}
      <section className="card">
        <h2 style={{ marginTop: 0 }}>Features — what makes QueuePulse different</h2>
        <p className="muted">Not just food ordering. QueuePulse manages demand before the queue even forms.</p>
        <div className="grid g3">
          {FEATURES.map((f) => (
            <article key={f.title} className="feature-card">
              <div className="emoji" style={{ fontSize: 30 }}>{f.icon}</div>
              <h3 style={{ margin: '8px 0 4px' }}>{f.title}</h3>
              <p className="muted" style={{ margin: '0 0 8px' }}>{f.desc}</p>
              <p className="feature-example">{f.example}</p>
            </article>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="card">
        <h2 style={{ marginTop: 0 }}>How it works — Student → Kitchen → Admin</h2>
        <div className="steps">
          <div className="step"><strong>1. Student orders</strong><p className="muted">Browse the live menu, add food to the cart and pick a 15-minute pickup slot. Full slots are refused — the next free slot is suggested.</p></div>
          <div className="step"><strong>2. Kitchen cooks</strong><p className="muted">Orders appear live, grouped by pickup slot. Kitchen moves each order PLACED → ACCEPTED → PREPARING → READY, guided by cook-ahead quantities.</p></div>
          <div className="step"><strong>3. Admin learns</strong><p className="muted">Analytics turn 30 days of orders into peak slots, popular items, waste reports and tomorrow’s forecast — so tomorrow is cooked right.</p></div>
        </div>
        <div className="steps" style={{ marginTop: 10 }}>
          <div className="step"><strong>1. Order</strong><p className="muted">Browse the live menu and add food to your cart.</p></div>
          <div className="step"><strong>2. Pick a slot</strong><p className="muted">Choose a 15-minute pickup slot. Full slots are refused — the next free slot is suggested.</p></div>
          <div className="step"><strong>3. Show token</strong><p className="muted">Every order gets a token like QP-1042. Show it at the counter to collect.</p></div>
        </div>
      </section>

      {/* Roles */}
      <section className="card">
        <h2 style={{ marginTop: 0 }}>Who it is for</h2>
        <div className="grid g3">
          {ROLES.map((r) => (
            <article key={r.role} className="feature-card">
              <div className="emoji" style={{ fontSize: 30 }}>{r.icon}</div>
              <p className="pill" style={{ margin: '8px 0 0' }}>{r.role}</p>
              <h3 style={{ margin: '6px 0 4px' }}>{r.title}</h3>
              <p className="muted" style={{ margin: '0 0 10px' }}>{r.desc}</p>
              <button className="btn small" onClick={() => onLogin(r.role.toLowerCase())}>{r.cta}</button>
            </article>
          ))}
        </div>
      </section>

      {/* Live slot meter preview */}
      <section className="card">
        <h2 style={{ marginTop: 0 }}>Live slot meter — today’s pickup slots</h2>
        <p className="muted">Capacity is enforced per slot (30 orders each). Green is calm, yellow is busy, red is nearly full.</p>
        {live.map((s) => {
          const lvl = meterLevel(s)
          const pct = Math.round((s.booked / s.capacity) * 100)
          return (
            <div key={s.id} style={{ display: 'flex', gap: 10, alignItems: 'center', margin: '8px 0' }}>
              <span style={{ width: 130 }}>{s.label}</span>
              <div className="bar" style={{ flex: 1 }}><div className={lvl.cls === 'red' ? '' : ''} style={{ width: `${pct}%`, background: lvl.cls === 'red' ? 'var(--red)' : lvl.cls === 'yellow' ? 'var(--yellow)' : 'var(--green)' }}></div></div>
              <span style={{ width: 110 }}>{s.booked}/{s.capacity} · {lvl.label}</span>
            </div>
          )
        })}
        <p className="muted">Try it: log in as Student, add a Samosa, and pick 1:00–1:15 PM. Fill it to 30/30 with the demo button in the cart — the next order is refused and 1:15–1:30 PM is suggested.</p>
      </section>

      {/* Popular today + forecast teaser */}
      <section className="card">
        <h3 style={{ marginTop: 0 }}>Popular today</h3>
        <div className="grid g3">
          {top.map((item) => (
            <div key={item.id}><span className="emoji">{item.emoji}</span><div><strong>{item.name}</strong><div className="muted">₹{item.price} · {item.prepTime} min</div></div></div>
          ))}
        </div>
        <h3>Tomorrow’s forecast</h3>
        <p className="muted">{FORECAST_TOMORROW.slice(0, 3).map((f) => `${f.name} ${f.predicted}`).join(' · ')} — and the kitchen already knows to prepare {COOK_AHEAD[0].prepareNow} samosas ahead for the 1:00–1:15 PM rush.</p>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div><strong>QueuePulse 1.0</strong><p className="muted">Smart campus canteen — React + Vite + Supabase (Postgres). All demo data is fictional.</p></div>
        <div><strong>Features</strong><p className="muted">Smart Slots · Live Meter · AI Forecast · Cook-Ahead · Tokens · Waste Intelligence</p></div>
        <div><strong>Built for</strong><p className="muted">Students · Kitchen staff · Admins — one canteen, one queue, zero waiting.</p></div>
      </footer>
    </div>
  )
}
