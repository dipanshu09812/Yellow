import React, { useMemo, useState } from 'react'
import { CATEGORIES, MENU_ITEMS, generateHistory30Days } from '../data/seed.js'
import { meterLevel, inr } from '../lib/analytics.js'

// Student dashboard, rebuilt in the reference "smart canteen OS" layout:
// live header -> headline + live stats -> today at a glance (active order,
// orders today, avg prep) -> menu -> smart slot allocation (cart + slots)
// -> QueuePulse meter -> recent orders. All numbers below are computed
// from the live seeded slot / order data, not hard-coded.
export default function StudentView({ user, menu, slots, orders, cart, setCart, onPlaceOrder, onCancelOrder, onFillSlot, lastResult, activeOrder, onRate }) {
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState('all')
  const [slotId, setSlotId] = useState('slot-1300')
  const [rating, setRating] = useState(0)
  const myOrders = useMemo(
    () => orders.filter((o) => o.studentName === user.name).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [orders, user.name]
  )
  const filtered = useMemo(() => menu.filter((m) => m.isAvailable && (cat === 'all' || m.categoryId === cat) && m.name.toLowerCase().includes(query.toLowerCase())), [menu, cat, query])
  const total = cart.reduce((s, c) => s + c.price * c.qty, 0)
  const selectedSlot = slots.find((s) => s.id === slotId)
  const active = activeOrder || myOrders.find((o) => ['PLACED', 'ACCEPTED', 'PREPARING', 'READY'].includes(o.status))

  // ---- live numbers, computed from seeded data ----
  const liveOrders = orders.filter((o) => ['PLACED', 'ACCEPTED', 'PREPARING', 'READY'].includes(o.status))
  const bookedTotal = slots.reduce((s, x) => s + x.booked, 0)
  const capacityTotal = slots.reduce((s, x) => s + x.capacity, 0)
  const util = capacityTotal ? bookedTotal / capacityTotal : 0
  const waitMin = 2 + liveOrders.length // 2 min base + ~1 min per live order ahead
  const workloadPct = Math.round(util * 100)
  const demand = util >= 0.7 ? { label: 'High demand', cls: 'red' } : util >= 0.4 ? { label: 'Moderate demand', cls: 'yellow' } : { label: 'Low demand', cls: 'green' }
  const calmest = [...slots].sort((a, b) => (a.booked / a.capacity) - (b.booked / b.capacity))[0]
  const busiest = [...slots].sort((a, b) => (b.booked / b.capacity) - (a.booked / a.capacity))[0]
  const avgPrepMin = menu.length ? menu.reduce((s, m) => s + m.prepTime, 0) / menu.length : 0
  const avgPrep = `${String(Math.floor(avgPrepMin)).padStart(2, '0')}:${String(Math.round((avgPrepMin % 1) * 60)).padStart(2, '0')}`
  const history = useMemo(() => generateHistory30Days(), [])
  const lastDay = history.days[history.days.length - 1]
  const weekAgo = history.days[history.days.length - 8]
  const ordersDelta = weekAgo ? Math.round(((lastDay.orders - weekAgo.orders) / weekAgo.orders) * 100) : 0
  const recent = myOrders.slice(0, 5)

  function add(item) {
    const found = cart.find((c) => c.id === item.id)
    if (found) setCart(cart.map((c) => c.id === item.id ? { ...c, qty: Math.min(c.qty + 1, item.stock) } : c))
    else setCart([...cart, { ...item, qty: 1 }])
  }
  function changeQty(id, d) {
    const item = menu.find((m) => m.id === id)
    setCart(cart.map((c) => c.id === id ? { ...c, qty: Math.min(c.qty + d, item ? item.stock : c.qty) } : c).filter((c) => c.qty > 0))
  }

  return (
    <div className="dash">
      {/* Live header + headline */}
      <div className="live-head">
        <span className="live-dot" /> CANTEEN LIVE
        <span className="muted" style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>· Open now · 12:30–2:15 PM</span>
      </div>
      <h1 className="dash-title">Order ahead. Skip the queue.</h1>
      <p className="dash-sub">
        Right now the canteen is running at <strong>{demand.label.toLowerCase()}</strong> — about {waitMin} minutes
        wait, kitchen at {workloadPct}% workload. {active ? `Your order ${active.token} is ${active.status.toLowerCase()}.` : 'No live order yet — pick a calmer slot below.'}
      </p>

      {/* Live stats */}
      <div className="grid g2">
        <div className="card stat-card">
          <div className="muted">Current wait</div>
          <div className="kpi">~{String(waitMin).padStart(2, '0')} min</div>
          <div className="muted">{waitMin <= 8 ? 'Lighter than usual' : 'Busier than usual'} · {liveOrders.length} live orders in the kitchen queue</div>
        </div>
        <div className="card stat-card">
          <div className="muted">Kitchen workload</div>
          <div className="kpi">~{workloadPct}%</div>
          <div className="muted">{workloadPct < 70 ? 'On track' : workloadPct < 85 ? 'Busy — expect a short wait' : 'Overloaded'} · {bookedTotal}/{capacityTotal} slots booked</div>
        </div>
      </div>

      {/* Today at a glance */}
      <section className="card">
        <h2 className="section-label">Today at a glance</h2>
        <div className="grid g3">
          <div className="glance-box">
            <div className="muted">Your active order</div>
            {active ? (
              <>
                <div><span className="token" style={{ fontSize: 24 }}>{active.token}</span> <span className="pill">{active.status}</span></div>
                <div className="muted">{active.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</div>
                <div className="muted">Pickup {active.slotLabel} · {inr(active.total)}</div>
                <div className="flow-steps">{['PLACED', 'ACCEPTED', 'PREPARING', 'READY', 'COLLECTED'].map((s) => (
                  <span key={s} className={`flow-step ${active.history.some((h) => h.status === s) ? 'done' : ''}`}>{s}</span>
                ))}</div>
                {['PLACED', 'ACCEPTED'].includes(active.status) && <button className="btn danger small" style={{ marginTop: 8 }} onClick={() => onCancelOrder(active.id)}>Cancel order (frees slot capacity)</button>}
              </>
            ) : <p className="muted">No active order. Add food below and pick a slot.</p>}
          </div>
          <div className="glance-box">
            <div className="muted">Orders today</div>
            <div className="kpi">{bookedTotal}</div>
            <div className="muted">{ordersDelta >= 0 ? `+${ordersDelta}%` : `${ordersDelta}%`} vs the same weekday last week</div>
          </div>
          <div className="glance-box">
            <div className="muted">Avg prep time</div>
            <div className="kpi">{avgPrep}</div>
            <div className="muted">Across the {menu.length} items on today&apos;s menu</div>
          </div>
        </div>
      </section>

      {/* Menu */}
      <section className="card">
        <h2 className="section-label">Menu — what&apos;s cooking</h2>
        <input placeholder="Search food — try samosa…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
          <button className={`btn small ${cat === 'all' ? '' : 'ghost'}`} onClick={() => setCat('all')}>All</button>
          {CATEGORIES.map((c) => <button key={c.id} className={`btn small ${cat === c.id ? '' : 'ghost'}`} onClick={() => setCat(c.id)}>{c.name}</button>)}
        </div>
        {filtered.length === 0 && <p className="muted">No items match that search.</p>}
        <div className="grid g2" style={{ marginTop: 12 }}>
          {filtered.map((item) => (
            <div className="card menu-card" key={item.id} style={{ marginBottom: 0 }}>
              <span className="emoji">{item.emoji}</span>
              <div style={{ flex: 1 }}>
                <strong>{item.name}</strong> <span className="pill">{item.popularity}★ popular</span>
                <div className="muted">{item.description}</div>
                <div>{inr(item.price)} · {item.prepTime} min · Stock {item.stock}</div>
                <button className="btn small" style={{ marginTop: 8 }} onClick={() => add(item)}>Add to cart</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Smart slot allocation — cart + slot picker + place order */}
      <section className="card">
        <h2 className="section-label">Smart slot allocation — pick a calmer window</h2>
        <p className="muted">Live slot updates. A slot only takes as many orders as the kitchen can cook — a full slot is refused and the next free one is suggested.</p>
        <div className="grid g2">
          <div>
            <h3 style={{ marginTop: 0 }}>Your cart</h3>
            {cart.length === 0 ? <p className="muted">Cart is empty. Add a samosa to try the demo.</p> : cart.map((c) => (
              <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, padding: '6px 0' }}>
                <span>{c.name} × {c.qty}</span>
                <span><button className="btn ghost small" onClick={() => changeQty(c.id, -1)}>−</button> <button className="btn ghost small" onClick={() => changeQty(c.id, 1)}>+</button> {inr(c.price * c.qty)}</span>
              </div>
            ))}
            <p><strong>Total: {inr(total)}</strong></p>
            {lastResult && lastResult.ok && <div className="success" style={{ marginTop: 10 }}>Order placed! Token <strong>{lastResult.order.token}</strong> · Slot {lastResult.order.slotLabel}</div>}
            {lastResult && lastResult.ok && lastResult.supabaseSaved === false && (
              <div className="error" style={{ marginTop: 8 }}>This order was placed on this device but could NOT be saved to Supabase — it may not appear on the kitchen dashboard. Please show your token {lastResult.order.token} at the counter.</div>
            )}
            {lastResult && lastResult.error && lastResult.error !== 'SLOT_FULL' && <div className="error" style={{ marginTop: 10 }}>{lastResult.error}</div>}
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              <button className="btn orange" disabled={!cart.length} onClick={() => onPlaceOrder(slotId)}>Place order</button>
              <button className="btn ghost small" onClick={onFillSlot} title="Demo helper: fills 1:00–1:15 PM to 30/30">Demo: fill 1:00–1:15 slot to 30/30</button>
            </div>
            <p className="muted">Capacity is enforced at order creation — a full slot is refused even if the button is still visible.</p>
          </div>
          <div>
            <h3 style={{ marginTop: 0 }}>Pickup slot</h3>
            <div className="grid">
              {slots.map((s) => {
                const m = meterLevel(s)
                const full = s.booked >= s.capacity
                return (
                  <button key={s.id} className={`slot ${slotId === s.id ? 'sel' : ''} ${full ? 'full' : ''}`} onClick={() => setSlotId(s.id)}>
                    <span className={`dot ${m.cls}`}></span><strong>{s.label}</strong> — {s.booked}/{s.capacity} · {full ? 'FULL' : m.label}
                    <div className="bar" style={{ marginTop: 6 }}><div style={{ width: `${Math.round((s.booked / s.capacity) * 100)}%` }}></div></div>
                  </button>
                )
              })}
            </div>
            {lastResult && lastResult.error === 'SLOT_FULL' && (
              <div className="error" style={{ marginTop: 10 }}>
                <strong>{selectedSlot?.label} is full ({selectedSlot?.booked}/{selectedSlot?.capacity}).</strong> Next available slot: {lastResult.suggestedSlot ? lastResult.suggestedSlot.label : 'none'}.
                {lastResult.suggestedSlot && <div style={{ marginTop: 8 }}><button className="btn" onClick={() => setSlotId(lastResult.suggestedSlot.id)}>Book {lastResult.suggestedSlot.label} instead</button></div>}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* QueuePulse meter */}
      <section className="card">
        <h2 className="section-label">QueuePulse meter — demand is {demand.label === 'High demand' ? 'high' : demand.label === 'Moderate demand' ? 'easing' : 'low'}</h2>
        <div className="grid g2">
          <div>
            <p><span className={`pill ${demand.cls}`}>{demand.label}</span></p>
            <p className="muted">Best time to arrive: <strong>{calmest.label}</strong> ({calmest.booked}/{calmest.capacity} booked) — the calmest window right now. Busiest: {busiest.label} ({busiest.booked}/{busiest.capacity}).</p>
            <div className="meter-track" aria-label={`Demand meter: ${workloadPct}%`}>
              <div className="meter-fill" style={{ width: `${workloadPct}%` }} />
              <span className="meter-marker" style={{ left: `${workloadPct}%` }} />
            </div>
            <div className="meter-labels"><span>Low</span><span>Moderate</span><span>High</span></div>
          </div>
          <div className="tip-box">
            <strong>Queue tip</strong>
            <p className="muted" style={{ margin: '6px 0 0' }}>Order now and pick {calmest.label} instead of {busiest.label} — you skip the rush at the counter. Today&apos;s special: Samosa + Cold Coffee combo — ₹89.</p>
          </div>
        </div>
      </section>

      {/* Recent orders */}
      <section className="card">
        <h2 className="section-label">Recent orders — good choices, on repeat</h2>
        {recent.length === 0 ? <p className="muted">No orders yet.</p> : recent.map((o) => (
          <div key={o.id} className="recent-row">
            <div style={{ flex: 1 }}>
              <strong>{o.token}</strong> <span className="pill">{o.status}</span>
              <div className="muted">{o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')} · Pickup {o.slotLabel}</div>
              <div className="muted">{new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {new Date(o.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
              {o.status === 'COLLECTED' && (
                <div style={{ marginTop: 6 }}>Rate: {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} className="btn ghost small" onClick={() => { setRating(n); onRate(o.id, n) }}>{n}★</button>
                ))} {o.rating ? `Saved: ${o.rating}★` : rating ? `Thanks — ${rating}★ recorded.` : ''}</div>
              )}
            </div>
            <strong>{inr(o.total)}</strong>
          </div>
        ))}
      </section>
    </div>
  )
}
