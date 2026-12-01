import React, { useState } from 'react'
import { COOK_AHEAD, MENU_ITEMS } from '../data/seed.js'
import { STATUS_FLOW, nextStatus, canTransition, inr } from '../lib/analytics.js'

export default function KitchenView({ orders, slots, onStatusChange, onVerifyToken }) {
  const [tokenInput, setTokenInput] = useState('')
  const [verifyMsg, setVerifyMsg] = useState('')
  const lowStock = MENU_ITEMS.filter((m) => m.stock < 60)
  const bySlot = {}
  orders.filter((o) => !['COLLECTED', 'CANCELLED', 'REJECTED'].includes(o.status)).forEach((o) => {
    bySlot[o.slotLabel] = bySlot[o.slotLabel] || []
    bySlot[o.slotLabel].push(o)
  })
  const toPrepare = {}
  orders.filter((o) => ['PLACED', 'ACCEPTED', 'PREPARING'].includes(o.status)).forEach((o) => o.items.forEach((i) => { toPrepare[i.name] = (toPrepare[i.name] || 0) + i.qty }))

  function verify() {
    const found = orders.find((o) => o.token.toUpperCase() === tokenInput.trim().toUpperCase())
    if (!found) { setVerifyMsg('Token not found. Check the token and try again.'); return }
    if (found.status !== 'READY') { setVerifyMsg(`${found.token} is ${found.status}, not READY yet — do not hand it over.`); return }
    onVerifyToken(found.id)
    setVerifyMsg(`${found.token} verified — marked COLLECTED.`)
  }

  return (
    <div>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Kitchen dashboard</h2>
        <p className="muted">Orders update live as students place them. Only valid status moves are allowed — PLACED can never jump straight to COLLECTED.</p>
        <p><strong>To prepare now:</strong> {Object.entries(toPrepare).map(([k, v]) => `${k} × ${v}`).join(' · ') || 'Nothing pending.'}</p>
      </div>

      {lowStock.length > 0 && (
        <div className="alert"><strong>Low-stock alerts:</strong> {lowStock.map((m) => `${m.name} (${m.stock} left)`).join(', ')}. Reorder soon.</div>
      )}

      <div className="card">
        <h3>Cook-ahead intelligence</h3>
        {COOK_AHEAD.map((c, i) => <p key={i}>Between {c.slot}, about {c.expected} {c.item.toLowerCase()}s may be ordered. <strong>Prepare {c.prepareNow} in advance.</strong></p>)}
      </div>

      <div className="card">
        <h3>Pickup verification</h3>
        <p className="muted">Enter the student&apos;s token. Only READY orders can be collected.</p>
        <div style={{ display: 'flex', gap: 8 }}>
          <input placeholder="e.g. QP-1042" value={tokenInput} onChange={(e) => setTokenInput(e.target.value)} />
          <button className="btn" onClick={verify}>Verify &amp; collect</button>
        </div>
        {verifyMsg && <p style={{ marginTop: 8 }}>{verifyMsg}</p>}
      </div>

      {Object.keys(bySlot).length === 0 && <div className="card"><p className="muted">No live orders. Place a student order to see it here.</p></div>}
      {Object.entries(bySlot).map(([slotLabel, list]) => (
        <div className="card" key={slotLabel}>
          <h3>Pickup {slotLabel} ({list.length} orders)</h3>
          {list.map((o) => {
            const next = nextStatus(o.status)
            return (
              <div key={o.id} style={{ borderTop: '1px solid #e4e7ec', padding: '12px 0' }}>
                <strong className="token" style={{ fontSize: 20 }}>{o.token}</strong> <span className="pill">{o.status}</span>
                <div>{o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')} — {inr(o.total)}</div>
                <div className="muted">Placed {new Date(o.createdAt).toLocaleTimeString()} · {o.history.map((h) => h.status).join(' → ')}</div>
                <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                  {next && <button className="btn small" onClick={() => onStatusChange(o.id, next)}>Mark {next}</button>}
                  {o.status === 'PLACED' && <button className="btn danger small" onClick={() => onStatusChange(o.id, 'REJECTED')}>Reject</button>}
                  {o.status === 'READY' && <button className="btn green small" onClick={() => onStatusChange(o.id, 'COLLECTED')}>Mark COLLECTED</button>}
                  <span className="muted">Invalid moves are rejected — e.g. PLACED → COLLECTED is {canTransition('PLACED', 'COLLECTED') ? 'allowed' : 'blocked'}.</span>
                </div>
              </div>
            )
          })}
        </div>
      ))}
      <p className="muted">Status flow: {STATUS_FLOW.join(' → ')} · Terminal: CANCELLED, REJECTED.</p>
    </div>
  )
}
