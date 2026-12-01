import React from 'react'
import { motion } from 'framer-motion'
import { Clock3, Flame, LayoutGrid, ShoppingBag } from 'lucide-react'
import { meterLevel } from '../../lib/analytics.js'

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55 } },
}

function levelColor(level) {
  return level === 'red' ? '#EF4444' : level === 'yellow' ? '#F59E0B' : '#22C55E'
}

export default function LiveStatus({ slots }) {
  const live = slots || []
  const booked = live.reduce((s, x) => s + x.booked, 0)
  const capacity = live.reduce((s, x) => s + x.capacity, 0)
  const free = live.filter((s) => s.booked < s.capacity).length
  const busiest = [...live].sort((a, b) => b.booked / b.capacity - a.booked / a.capacity)[0]

  const metrics = [
    { icon: ShoppingBag, label: 'Current Orders', value: String(booked), sub: 'booked across today’s slots' },
    { icon: Clock3, label: 'Average Waiting Time', value: '4 min', sub: 'lighter than usual today' },
    { icon: LayoutGrid, label: 'Available Pickup Slots', value: `${free} of ${live.length}`, sub: 'slots still open' },
    { icon: Flame, label: 'Popular Food Today', value: 'Samosa', sub: '120 expected tomorrow' },
  ]

  return (
    <section id="live-status" className="pl-section" aria-labelledby="live-status-heading">
      <div className="pl-wrap">
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }} variants={fadeUp}>
          <p className="pl-section-label">LIVE CANTEEN STATUS</p>
          <h2 id="live-status-heading" className="pl-section-title">Know Before You Go.</h2>
          <p className="pl-section-sub">Check live canteen activity and choose the smartest pickup time.</p>
        </motion.div>

        <div className="pl-metrics">
          {metrics.map((m, i) => (
            <motion.article
              key={m.label}
              className="pl-glass-card"
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-60px' }}
              variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.07 } } }}
            >
              <span className="pl-icon-chip"><m.icon size={19} aria-hidden="true" /></span>
              <p className="pl-metric-label">{m.label}</p>
              <p className="pl-metric-value">{m.value}</p>
              <p className="pl-metric-sub">{m.sub}</p>
            </motion.article>
          ))}
        </div>

        <motion.div
          className="pl-glass-card pl-util"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          variants={fadeUp}
        >
          <div className="pl-util-head">
            <h3>Pickup slot utilisation</h3>
            <span className="pl-demo-tag">DEMO DATA</span>
          </div>
          <p className="pl-muted-text">Busiest right now: {busiest?.label} ({busiest?.booked}/{busiest?.capacity}). Capacity is enforced per slot — 30 orders each.</p>
          <ul className="pl-util-list">
            {live.slice(0, 4).map((s) => {
              const lvl = meterLevel(s)
              const pct = Math.round((s.booked / s.capacity) * 100)
              return (
                <li key={s.id}>
                  <div className="pl-util-row">
                    <span>{s.label}</span>
                    <span>{s.booked}/{s.capacity} · {lvl.label}</span>
                  </div>
                  <div className="pl-progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${s.label} utilisation ${pct}%`}>
                    <motion.div
                      className="pl-progress-fill"
                      style={{ background: levelColor(lvl.cls) }}
                      initial={{ width: 0 }}
                      whileInView={{ width: `${pct}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                    />
                  </div>
                </li>
              )
            })}
          </ul>
          <p className="pl-util-foot">Total booked today: {booked} / {capacity} slots.</p>
        </motion.div>
      </div>
    </section>
  )
}
