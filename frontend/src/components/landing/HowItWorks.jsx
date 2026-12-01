import React from 'react'
import { motion } from 'framer-motion'
import { Clock3, ShoppingBag, UtensilsCrossed } from 'lucide-react'

const STEPS = [
  { n: '01', icon: UtensilsCrossed, title: 'Choose Your Food', desc: 'Browse your favorite campus meals and add them to your cart.' },
  { n: '02', icon: Clock3, title: 'Reserve Your Slot', desc: 'Select an available pickup time without worrying about long queues.' },
  { n: '03', icon: ShoppingBag, title: 'Grab & Go', desc: 'Get your digital token and collect your food when it’s ready.' },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="pl-section" aria-labelledby="how-heading">
      <div className="pl-wrap">
        <motion.div
          className="pl-center"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.55 }}
        >
          <p className="pl-section-label">HOW IT WORKS</p>
          <h2 id="how-heading" className="pl-section-title">Three Steps. Zero Queue Stress.</h2>
          <p className="pl-section-sub">From hungry to holding your food — in three taps.</p>
        </motion.div>
        <div className="pl-steps">
          {STEPS.map((s, i) => (
            <motion.article
              key={s.n}
              className="pl-glass-card pl-step-card"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <span className="pl-step-num" aria-hidden="true">{s.n}</span>
              <span className="pl-icon-chip"><s.icon size={20} aria-hidden="true" /></span>
              <h3>{s.title}</h3>
              <p className="pl-muted-text">{s.desc}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}
