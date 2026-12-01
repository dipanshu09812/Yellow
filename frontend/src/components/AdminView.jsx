import React, { useMemo, useState } from 'react'
import { CATEGORIES, FORECAST_TOMORROW, MENU_ITEMS, generateHistory30Days } from '../data/seed.js'
import { supabaseConfigured, supabaseUrl } from '../supabaseClient.js'
import { inr } from '../lib/analytics.js'

export default function AdminView({ menu, setMenu, slots, setSlots, orders, users, setUsers }) {
  const [tab, setTab] = useState('analytics')
  const [newName, setNewName] = useState('')
  const [newPrice, setNewPrice] = useState('')
  const history = useMemo(() => generateHistory30Days(), [])
  const popular = useMemo(() => Object.entries(history.itemTotals).map(([id, qty]) => {
    const m = MENU_ITEMS.find((x) => x.id === id)
    return { name: m ? m.name : id, qty, revenue: qty * (m ? m.price : 0) }
  }).sort((a, b) => b.qty - a.qty), [history])
  const maxQty = Math.max(...popular.map((p) => p.qty), 1)
  const maxDay = Math.max(...history.days.map((d) => d.orders), 1)
  const cancelled = orders.filter((o) => o.status === 'CANCELLED').length
  const waste = popular.slice(0, 3).map((p) => ({ name: p.name, overprepared: Math.round(p.qty * 0.08) }))

  function toggleAvailable(id) { setMenu(menu.map((m) => m.id === id ? { ...m, isAvailable: !m.isAvailable } : m)) }
  function updateStock(id, stock) { setMenu(menu.map((m) => m.id === id ? { ...m, stock: Math.max(0, Number(stock) || 0) } : m)) }
  function updateCapacity(id, capacity) { setSlots(slots.map((s) => s.id === id ? { ...s, capacity: Math.max(1, Number(capacity) || 30) } : s)) }
  function addMenuItem() {
    if (!newName.trim() || !newPrice) return
    setMenu([...menu, { id: `m-${Date.now()}`, name: newName.trim(), description: 'Added by admin.', categoryId: 'snacks', price: Number(newPrice), stock: 50, prepTime: 8, isAvailable: true, popularity: 50, emoji: '🍽️' }])
    setNewName(''); setNewPrice('')
  }

  return (
    <div>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Admin dashboard</h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {['analytics', 'menu', 'slots', 'inventory', 'users', 'forecast', 'supabase'].map((t) => (
            <button key={t} className={`btn small ${tab === t ? '' : 'ghost'}`} onClick={() => setTab(t)}>{t[0].toUpperCase() + t.slice(1)}</button>
          ))}
        </div>
      </div>

      {tab === 'analytics' && (
        <div>
          <div className="grid g3">
            <div className="card"><div className="muted">Orders (30 days)</div><div className="kpi">{history.totalOrders.toLocaleString('en-IN')}</div></div>
            <div className="card"><div className="muted">Revenue (30 days)</div><div className="kpi">{inr(history.totalRevenue)}</div></div>
            <div className="card"><div className="muted">Live orders today</div><div className="kpi">{orders.length}</div><div className="muted">Cancelled: {cancelled}</div></div>
            <div className="card"><div className="muted">Avg orders / slot</div><div className="kpi">{Math.round(history.totalOrders / 30 / 7)}</div></div>
          </div>
          <div className="card">
            <h3>Daily orders — last 30 days</h3>
            {history.days.map((d) => (
              <div key={d.date} style={{ display: 'flex', gap: 8, alignItems: 'center', margin: '4px 0' }}>
                <span style={{ width: 90 }}>{d.date.slice(5)}</span>
                <div className="bar" style={{ flex: 1 }}><div style={{ width: `${Math.round((d.orders / maxDay) * 100)}%` }}></div></div>
                <span style={{ width: 110 }}>{d.orders} orders · {inr(d.revenue)}</span>
              </div>
            ))}
          </div>
          <div className="card">
            <h3>Most popular items (30 days)</h3>
            {popular.slice(0, 5).map((p) => (
              <div key={p.name} style={{ margin: '8px 0' }}><strong>{p.name}</strong> — {p.qty} sold · {inr(p.revenue)}<div className="bar orange"><div style={{ width: `${Math.round((p.qty / maxQty) * 100)}%` }}></div></div></div>
            ))}
            <h3>Peak 15-minute slots</h3>
            <p>1:00–1:15 PM is the peak slot, followed by 12:45–1:00 PM and 1:15–1:30 PM. Keep 1:00–1:15 capacity at 30 and nudge students to 1:30–1:45 PM.</p>
            <h3>Food waste intelligence</h3>
            <p className="muted">Estimated over-preparation (8% of top sellers): {waste.map((w) => `${w.name} ~${w.overprepared}`).join(', ')}. Cook-ahead quantities in the Kitchen view reduce this.</p>
            <h3>Slot utilisation</h3>
            {slots.map((s) => <p key={s.id}>{s.label}: {s.booked}/{s.capacity} ({Math.round((s.booked / s.capacity) * 100)}%)</p>)}
          </div>
        </div>
      )}

      {tab === 'menu' && (
        <div className="card">
          <h3>Menu management</h3>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            <input placeholder="New item name" value={newName} onChange={(e) => setNewName(e.target.value)} style={{ maxWidth: 240 }} />
            <input placeholder="Price ₹" type="number" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} style={{ maxWidth: 140 }} />
            <button className="btn" onClick={addMenuItem}>Add item</button>
          </div>
          <table><thead><tr><th>Item</th><th>Category</th><th>Price</th><th>Stock</th><th>Available</th></tr></thead>
          <tbody>{menu.map((m) => (
            <tr key={m.id}><td>{m.emoji} {m.name}</td><td>{CATEGORIES.find((c) => c.id === m.categoryId)?.name || m.categoryId}</td><td>₹{m.price}</td>
            <td><input type="number" value={m.stock} onChange={(e) => updateStock(m.id, e.target.value)} style={{ width: 80 }} /></td>
            <td><button className="btn ghost small" onClick={() => toggleAvailable(m.id)}>{m.isAvailable ? 'Disable' : 'Enable'}</button></td></tr>
          ))}</tbody></table>
        </div>
      )}

      {tab === 'slots' && (
        <div className="card"><h3>Slot management</h3>
          {slots.map((s) => (
            <div key={s.id} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '8px 0' }}>
              <strong style={{ width: 160 }}>{s.label}</strong><span>Booked {s.booked}</span>
              <label>Capacity <input type="number" value={s.capacity} onChange={(e) => updateCapacity(s.id, e.target.value)} style={{ width: 80 }} /></label>
            </div>
          ))}
          <p className="muted">Capacity is enforced at order creation. Raising capacity above booked count re-opens a slot.</p>
        </div>
      )}

      {tab === 'inventory' && (
        <div className="card"><h3>Inventory</h3>
          <p className="muted">Edit the available quantity to restock — low items (under 60) are flagged for reorder.</p>
          <table><thead><tr><th>Item</th><th>Available</th><th>Reorder threshold</th><th>Status</th></tr></thead>
          <tbody>{menu.map((m) => <tr key={m.id}><td>{m.name}</td>
            <td><input type="number" value={m.stock} onChange={(e) => updateStock(m.id, e.target.value)} style={{ width: 80 }} /></td>
            <td>60</td><td>{m.stock < 60 ? <span className="pill red">LOW — reorder</span> : <span className="pill green">OK</span>}</td></tr>)}</tbody></table>
        </div>
      )}

      {tab === 'users' && (
        <div className="card"><h3>User management</h3>
          <p className="muted">Change a user&apos;s role to move them between student, kitchen and admin. (Seeded demo users — real accounts are managed in Supabase Auth.)</p>
          <table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>ID</th></tr></thead>
          <tbody>{users.map((u) => <tr key={u.id}><td>{u.name}</td><td>{u.email}</td>
            <td><select value={u.role} onChange={(e) => setUsers(users.map((x) => x.id === u.id ? { ...x, role: e.target.value } : x))}>
              <option value="student">student</option><option value="kitchen">kitchen</option><option value="admin">admin</option>
            </select></td>
            <td>{u.studentId || '—'}</td></tr>)}</tbody></table>
        </div>
      )}

      {tab === 'forecast' && (
        <div className="card"><h3>Demand forecast — tomorrow&apos;s lunch</h3>
          <p className="muted">Statistical forecast from 30 days of history (weekday-adjusted averages). AI explanations can be added later.</p>
          <table><thead><tr><th>Food</th><th>Predicted quantity</th><th>Confidence</th></tr></thead>
          <tbody>{FORECAST_TOMORROW.map((f) => <tr key={f.name}><td>{f.name}</td><td>{f.predicted}</td><td>{f.confidence}%</td></tr>)}</tbody></table>
        </div>
      )}

      {tab === 'supabase' && (
        <div className="card"><h3>Supabase &amp; Settings</h3>
          <p><strong>Status:</strong> {supabaseConfigured ? <span className="pill green">Connected</span> : <span className="pill yellow">Demo mode — not connected</span>}</p>
          {supabaseConfigured && <p className="muted">Project URL: {supabaseUrl}</p>}
          <p className="muted">Supabase project: QueuePulse — https://uockkwnkyatphydhsgkj.supabase.co (Mumbai, ap-south-1). Run <code>database/supabase/schema.sql</code> in the Supabase Dashboard → SQL Editor, then set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel → Project Settings → Environment Variables (or a local .env file). Never commit .env — it is gitignored. The full schema (8 tables, RLS, atomic reserve_slot()) is in database/supabase/schema.sql in this repo.</p>
          <p className="muted">Tables: profiles, categories, menu_items, orders, pickup_slots, inventory, forecasts, notifications.</p>
        </div>
      )}
    </div>
  )
}
