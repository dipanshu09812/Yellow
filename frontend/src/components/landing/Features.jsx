import React from 'react'
import { motion } from 'framer-motion'
import { Activity, BrainCircuit, Clock3, Zap } from 'lucide-react'

const ITEMS = [
  { icon: Clock3, title: 'No More Long Queues', desc: 'Reserve your pickup slot and spend your break doing what matters.' },
  { icon: Zap, title: 'Faster Food Pickup', desc: 'Digital tokens make order collection simple and convenient.' },
  { icon: Activity, title: 'Real-Time Tracking', desc: 'Stay updated from order confirmation to food pickup.' },
  { icon: BrainCircuit, title: 'Smart Kitchen Intelligence', desc: 'Historical demand helps kitchens prepare the right food at the right time.' },
]

export default function Features() {
  return (
    <section id="features" className="pl-section" aria-labelledby="why-heading">
      <div className="pl-wrap">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.55 }}
        >
          <p className="pl-section-label">WHY QUEUEPULSE</p>
          <h2 id="why-heading" className="pl-section-title">More Than Just Online Ordering.</h2>
          <p className="pl-section-sub">A canteen operating system — not another food delivery app.</p>
        </motion.div>
        <div className="pl-why-grid">
          {ITEMS.map((f, i) => (
            <motion.article
              key={f.title}
              className="pl-glass-card pl-why-card"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: i * 0.07 }}
              whileHover={{ y: -4 }}
            >
              <span className="pl-icon-chip"><f.icon size={20} aria-hidden="true" /></span>
              <h3>{f.title}</h3>
              <p className="pl-muted-text">{f.desc}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}
