import React from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, ArrowRight, BrainCircuit, CheckCircle2, ChefHat } from 'lucide-react'
import { COOK_AHEAD, FORECAST_TOMORROW } from '../../data/seed.js'

const WEEK = [
  { day: 'Mon', orders: 182 },
  { day: 'Tue', orders: 214 },
  { day: 'Wed', orders: 198 },
  { day: 'Thu', orders: 231 },
  { day: 'Fri', orders: 247 },
  { day: 'Sat', orders: 118 },
  { day: 'Sun', orders: 96 },
]
const MAX_WEEK = Math.max(...WEEK.map((w) => w.orders))

const LIST = [
  'Daily demand forecasting',
  'Popular food predictions',
  'Peak-hour analysis',
  'Cook-ahead recommendations',
  'Inventory monitoring',
]

export default function SmartKitchen({ onExplore }) {
  return (
    <section id="smart-kitchen" className="pl-section" aria-labelledby="kitchen-heading">
      <div className="pl-wrap pl-split">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.55 }}
        >
          <p className="pl-section-label"><BrainCircuit size={13} aria-hidden="true" /> INTELLIGENT FOOD MANAGEMENT</p>
          <h2 id="kitchen-heading" className="pl-section-title">Predict Demand.<br />Reduce Waste.<br />Cook Smarter.</h2>
          <p className="pl-section-sub">
            QueuePulse transforms historical ordering data into actionable kitchen
            insights, helping canteens prepare smarter and avoid unnecessary food wastage.
          </p>
          <ul className="pl-check-list">
            {LIST.map((item) => (
              <li key={item}><CheckCircle2 size={17} aria-hidden="true" /> {item}</li>
            ))}
          </ul>
          <button className="pl-btn pl-btn-primary pl-btn-lg" onClick={onExplore} style={{ marginTop: 8 }}>
            Explore Smart Features <ArrowRight size={17} aria-hidden="true" />
          </button>
        </motion.div>

        <motion.div
          className="pl-glass-card pl-analytics-mock"
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, delay: 0.1 }}
          aria-label="Smart kitchen analytics preview"
        >
          <div className="pl-util-head">
            <h3><ChefHat size={17} aria-hidden="true" /> Kitchen Intelligence</h3>
            <span className="pl-demo-tag">DEMO DATA</span>
          </div>
          <p className="pl-mock-label">Weekly food demand · orders</p>
          <div className="pl-bar-chart" role="img" aria-label="Weekly demand bar chart, Friday highest at 247 orders">
            {WEEK.map((w) => (
              <div key={w.day} className="pl-bar-col">
                <motion.div
                  className="pl-bar"
                  initial={{ height: 0 }}
                  whileInView={{ height: `${Math.round((w.orders / MAX_WEEK) * 96)}px` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7 }}
                  title={`${w.day}: ${w.orders} orders`}
                />
                <span>{w.day}</span>
              </div>
            ))}
          </div>
          <p className="pl-mock-label">Top 5 food items · tomorrow</p>
          <ol className="pl-top-list">
            {FORECAST_TOMORROW.slice(0, 5).map((f, i) => (
              <li key={f.name}>
                <span>{i + 1}. {f.name}</span>
                <strong>{f.predicted} expected</strong>
              </li>
            ))}
          </ol>
          <div className="pl-predict-cards">
            {FORECAST_TOMORROW.slice(0, 3).map((f) => (
              <div key={f.name} className="pl-predict-card">
                <span>{f.name}</span>
                <strong>{f.predicted}</strong>
                <small>{f.confidence}% confidence</small>
              </div>
            ))}
          </div>
          <p className="pl-inventory-warn"><AlertTriangle size={15} aria-hidden="true" /> Inventory warning: Chole Bhature stock is low (55 left) — reorder soon.</p>
          <p className="pl-cook-tip">
            <strong>Cook-ahead:</strong> Prepare 25 additional samosas before 1 PM. ({COOK_AHEAD[0].expected} expected in the 1:00–1:15 PM rush.)
          </p>
        </motion.div>
      </div>
    </section>
  )
}
