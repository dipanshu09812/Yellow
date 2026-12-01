import React, { useMemo, useState } from 'react'
import { CATEGORIES, MENU_ITEMS } from '../data/seed.js'
import { meterLevel, inr } from '../lib/analytics.js'

export default function StudentView({ user, menu, slots, orders, cart, setCart, onPlaceOrder, onCancelOrder, onFillSlot, lastResult, activeOrder, onRate }) {
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState('all')
  const [slotId, setSlotId] = useState('slot-1300')
  const [rating, setRating] = useState(0)
  const myOrders = orders.filter((o) => o.studentName === user.name || o.studentName === 'Demo Student')
  const filtered = useMemo(() => menu.filter((m) => m.isAvailable && (cat === 'all' || m.categoryId === cat) && m.name.toLowerCase().includes(query.toLowerCase())), [menu, cat, query])
  const total = cart.reduce((s, c) => s + c.price * c.qty, 0)
  const selectedSlot = slots.find((s) => s.id === slotId)
  const active = activeOrder || myOrders.find((o) => ['PLACED', 'ACCEPTED', 'PREPARING', 'READY'].includes(o.status))

  function add(item) {
    const found = cart.find((c) => c.id === item.id)
    if (found) setCart(cart.map((c) => c.id === item.id ? { ...c, qty: Math.min(c.qty + 1, item.stock) } : c))
    else setCart([...cart, { ...item, qty: 1 }])
  }
  function changeQty(id, d) {
    setCart(cart.map((c) => c.id === id ? { ...c, qty: c.qty + d } : c).filter((c) => c.qty > 0))
  }

  return (
    <div>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Hi {user.name} 👋</h2>
        <p className="muted">Today&apos;s special: Samosa + Cold Coffee combo — ₹89. Canteen open 12:30–2:15 PM.</p>
        <input placeholder="Search food — try samosa…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
          <button className={`btn small ${cat === 'all' ? '' : 'ghost'}`} onClick={() => setCat('all')}>All</button>
          {CATEGORIES.map((c) => <button key={c.id} className={`btn small ${cat === c.id ? '' : 'ghost'}`} onClick={() => setCat(c.id)}>{c.name}</button>)}
        </div>
      </div>

      {active && (
        <div className="card">
          <h3>Live order tracker — <span className="token">{active.token}</span></h3>
          <p><span className="pill">{active.status}</span> · Slot {active.slotLabel} · {inr(active.total)}</p>
          <p className="muted">{active.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</p>
          <p className="muted">Status history: {active.history.map((h) => h.status).join(' → ')}</p>
          {['PLACED', 'ACCEPTED'].includes(active.status) && <button className="btn danger small" onClick={() => onCancelOrder(active.id)}>Cancel order (frees slot capacity)</button>}
          {active.status === 'COLLECTED' && (
            <div>Rate your experience: {[1, 2, 3, 4, 5].map((n) => <button key={n} className="btn ghost small" onClick={() => { setRating(n); onRate(active.id, n) }}>{n}★</button>)} {rating ? `Thanks — ${rating}★ recorded.` : ''}</div>
          )}
        </div>
      )}

      <div className="grid g2">
        <div>
          <h3>Menu</h3>
          {filtered.length === 0 && <p className="muted">No items match that search.</p>}
          {filtered.map((item) => (
            <div className="card menu-card" key={item.id}>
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

        <div>
          <div className="card" style={{ position: 'sticky', top: 70 }}>
            <h3 style={{ marginTop: 0 }}>Your cart</h3>
            {cart.length === 0 ? <p className="muted">Cart is empty. Add a samosa to try the demo.</p> : cart.map((c) => (
              <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, padding: '6px 0' }}>
                <span>{c.name} × {c.qty}</span>
                <span><button className="btn ghost small" onClick={() => changeQty(c.id, -1)}>−</button> <button className="btn ghost small" onClick={() => changeQty(c.id, 1)}>+</button> {inr(c.price * c.qty)}</span>
              </div>
            ))}
            <p><strong>Total: {inr(total)}</strong></p>
            <h4>Pickup slot — Live Queue Meter</h4>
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
                <strong>{selectedSlot?.label} is full (30/30).</strong> Next available slot: {lastResult.suggestedSlot ? lastResult.suggestedSlot.label : 'none'}.
                {lastResult.suggestedSlot && <div style={{ marginTop: 8 }}><button className="btn" onClick={() => setSlotId(lastResult.suggestedSlot.id)}>Book {lastResult.suggestedSlot.label} instead</button></div>}
              </div>
            )}
            {lastResult && lastResult.ok && <div className="success" style={{ marginTop: 10 }}>Order placed! Token <strong>{lastResult.order.token}</strong> · Slot {lastResult.order.slotLabel}</div>}
            {lastResult && lastResult.error && lastResult.error !== 'SLOT_FULL' && <div className="error" style={{ marginTop: 10 }}>{lastResult.error}</div>}
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              <button className="btn orange" disabled={!cart.length} onClick={() => onPlaceOrder(slotId)}>Place order</button>
              <button className="btn ghost small" onClick={onFillSlot} title="Demo helper: fills 1:00–1:15 PM to 30/30">Demo: fill 1:00–1:15 slot to 30/30</button>
            </div>
            <p className="muted">Capacity is enforced at order creation — a full slot is refused even if the button is still visible.</p>
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Order history</h3>
        {myOrders.length === 0 ? <p className="muted">No orders yet.</p> : (
          <table><thead><tr><th>Token</th><th>Items</th><th>Slot</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>{myOrders.map((o) => <tr key={o.id}><td><strong>{o.token}</strong></td><td>{o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</td><td>{o.slotLabel}</td><td>{inr(o.total)}</td><td>{o.status}</td></tr>)}</tbody></table>
        )}
      </div>
    </div>
  )
}
