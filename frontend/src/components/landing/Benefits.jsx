import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Bell, CheckCircle2, MapPin, Zap } from 'lucide-react'
import { CAFETERIA_IMAGE } from './images.js'

const BENEFITS = [
  { icon: Zap, title: 'Spend less time waiting', desc: 'Your slot is held before you leave class.' },
  { icon: MapPin, title: 'Order from anywhere on campus', desc: 'Library, lab or lawn — order from wherever you are.' },
  { icon: Bell, title: 'Know when food is ready', desc: 'Live tracking tells you the moment your token is called.' },
  { icon: CheckCircle2, title: 'Collect orders easily', desc: 'Show your token, grab your food, get back to your break.' },
]

export default function Benefits() {
  const [imgFailed, setImgFailed] = useState(false)
  return (
    <section id="about" className="pl-section" aria-labelledby="benefits-heading">
      <div className="pl-wrap pl-split">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.55 }}
        >
          <p className="pl-section-label">STUDENT BENEFITS</p>
          <h2 id="benefits-heading" className="pl-section-title">Your Break Should Be Yours.</h2>
          <p className="pl-section-sub">
            QueuePulse gives your lunch break back — less standing in line, more
            time with friends, food and fresh air.
          </p>
          <ul className="pl-benefits">
            {BENEFITS.map((b) => (
              <li key={b.title}>
                <span className="pl-icon-chip"><b.icon size={18} aria-hidden="true" /></span>
                <div>
                  <strong>{b.title}</strong>
                  <p className="pl-muted-text">{b.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </motion.div>
        <motion.div
          className="pl-benefit-img"
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          {imgFailed ? (
            <div className="pl-food-fallback pl-benefit-fallback" aria-hidden="true"><span>QP</span></div>
          ) : (
            <img
              src={CAFETERIA_IMAGE.src}
              alt={CAFETERIA_IMAGE.alt}
              loading="lazy"
              onError={() => setImgFailed(true)}
            />
          )}
          <div className="pl-benefit-overlay">
            <p><strong>4 minutes</strong> average wait with QueuePulse</p>
            <p className="pl-muted-text">vs 10–20 minutes in a physical queue</p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
