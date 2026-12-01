import React from 'react'
import { MENU_ITEMS, INITIAL_SLOTS } from '../data/seed.js'
import { meterLevel } from '../lib/analytics.js'

export default function Landing({ onLogin, slots }) {
  const live = slots || INITIAL_SLOTS
  const busiest = [...live].sort((a, b) => b.booked / b.capacity - a.booked / a.capacity)[0]
  const m = meterLevel(busiest)
  return (
    <div>
      <div className="hero">
        <h1>QueuePulse — skip the queue, not lunch.</h1>
        <p>Smart campus canteen: order ahead, pick a pickup slot, get a token, collect when it is ready. The kitchen cooks to demand, not guesswork.</p>
        <p><span className={`dot ${m.cls}`}></span>Live meter right now: <strong>{m.label}</strong> — busiest slot {busiest.label} ({busiest.booked}/{busiest.capacity})</p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
          <button className="btn orange" onClick={() => onLogin('student')}>Order as Student</button>
          <button className="btn ghost" onClick={() => onLogin('kitchen')}>Kitchen Dashboard</button>
          <button className="btn ghost" onClick={() => onLogin('admin')}>Admin Dashboard</button>
        </div>
      </div>
      <div className="steps">
        <div className="step"><strong>1. Order</strong><p className="muted">Browse the live menu and add food to your cart.</p></div>
        <div className="step"><strong>2. Pick a slot</strong><p className="muted">Choose a 15-minute pickup slot. Full slots are refused — the next free slot is suggested.</p></div>
        <div className="step"><strong>3. Show token</strong><p className="muted">Every order gets a token like QP-1042. Show it at the counter to collect.</p></div>
      </div>
      <div className="card">
        <h3>Popular today</h3>
        <div className="grid g3">
          {[...MENU_ITEMS].sort((a, b) => b.popularity - a.popularity).slice(0, 3).map((item) => (
            <div key={item.id}><span className="emoji">{item.emoji}</span><div><strong>{item.name}</strong><div className="muted">₹{item.price} · {item.prepTime} min</div></div></div>
          ))}
        </div>
      </div>
      <div className="card">
        <h3>About QueuePulse</h3>
        <p className="muted">QueuePulse manages demand before the queue forms: smart slot allocation by kitchen capacity, a live crowd meter, cook-ahead forecasts from 30 days of history, and food-waste tracking. Built with React + Vite + Supabase (Postgres).</p>
      </div>
    </div>
  )
}
