import React, { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { generateHistory30Days } from '../../data/seed.js'

function CountUp({ to }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const reduce = useReducedMotion()
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (!inView) return
    if (reduce) { setValue(to); return }
    const start = performance.now()
    const dur = 1100
    let raf
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur)
      setValue(Math.round(to * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, to, reduce])

  return <span ref={ref}>{value.toLocaleString('en-IN')}</span>
}

export default function Analytics({ slots }) {
  const history = generateHistory30Days()
  const today = history.days[history.days.length - 1]
  const live = slots || []
  const booked = live.reduce((s, x) => s + x.booked, 0)
  const capacity = live.reduce((s, x) => s + x.capacity, 0)
  const utilisation = capacity ? Math.round((booked / capacity) * 100) : 0

  const stats = [
    { label: 'Total Orders Today', value: <CountUp to={today.orders} />, sub: 'demo data · 30-day history' },
    { label: 'Most Popular Item', value: 'Samosa', sub: '120 expected tomorrow' },
    { label: 'Peak Pickup Time', value: '1:00–1:15 PM', sub: '27 of 30 slots booked' },
    { label: 'Slot Utilisation', value: `${utilisation}%`, sub: `${booked} of ${capacity} slots booked` },
  ]

  return (
    <section className="pl-section pl-stats" aria-label="Canteen analytics">
      <div className="pl-wrap">
        <p className="pl-section-label">ANALYTICS · DEMO DATA</p>
        <div className="pl-stats-grid">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              className="pl-stat"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: i * 0.07 }}
            >
              <p className="pl-stat-value">{s.value}</p>
              <p className="pl-stat-label">{s.label}</p>
              <p className="pl-stat-sub">{s.sub}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
