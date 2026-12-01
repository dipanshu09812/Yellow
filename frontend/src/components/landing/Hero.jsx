import React from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Bell, CheckCircle2, Clock3, Flame, TrendingDown, Zap } from 'lucide-react'
import { HERO_FOOD_IMAGE } from './images.js'

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.55, delay: i * 0.1 } }),
}

function Float({ children, delay = 0, className = '' }) {
  const reduce = useReducedMotion()
  if (reduce) return <div className={className}>{children}</div>
  return (
    <motion.div
      className={className}
      animate={{ y: [0, -8, 0] }}
      transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay }}
    >
      {children}
    </motion.div>
  )
}

export default function Hero({ onLogin, onRegister, user, onGoDashboard, slots }) {
  const live = slots || []
  const queueCount = live.reduce((s, x) => s + x.booked, 0)
  const startOrdering = () => (user ? onGoDashboard() : onLogin('student'))

  return (
    <section id="home" className="pl-hero">
      <div className="pl-hero-glow" aria-hidden="true" />
      <div className="pl-hero-inner">
        <motion.div
          className="pl-hero-copy"
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: {} }}
        >
          <motion.p className="pl-badge" variants={fadeUp} custom={0}>
            <Zap size={13} aria-hidden="true" /> SMART CAMPUS FOOD EXPERIENCE
          </motion.p>
          <motion.h1 className="pl-hero-title" variants={fadeUp} custom={1}>
            Skip The Queue.
            <br />
            <span className="pl-gradient-text">Enjoy Your Break.</span>
          </motion.h1>
          <motion.p className="pl-hero-sub" variants={fadeUp} custom={2}>
            Your campus canteen, now smarter. Order your favorite food, reserve
            your pickup slot, and collect it without wasting time in long queues.
          </motion.p>
          <motion.div className="pl-hero-ctas" variants={fadeUp} custom={3}>
            <button className="pl-btn pl-btn-primary pl-btn-lg" onClick={startOrdering}>
              Start Ordering <ArrowRight size={17} aria-hidden="true" />
            </button>
            <button
              className="pl-btn pl-btn-outline pl-btn-lg"
              onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Explore How It Works
            </button>
          </motion.div>
          <motion.ul className="pl-hero-points" variants={fadeUp} custom={4}>
            <li><CheckCircle2 size={15} aria-hidden="true" /> Fast pickup</li>
            <li><CheckCircle2 size={15} aria-hidden="true" /> Live order tracking</li>
            <li><CheckCircle2 size={15} aria-hidden="true" /> Smart slot booking</li>
          </motion.ul>
          {!user && (
            <motion.p className="pl-hero-note" variants={fadeUp} custom={5}>
              New here? Sign up takes 30 seconds — just your name, email and password.{' '}
              <button className="pl-link" onClick={() => onRegister('student')}>Create an account →</button>
            </motion.p>
          )}
        </motion.div>

        {/* Floating product dashboard mockup */}
        <motion.div
          className="pl-mock"
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          aria-label="QueuePulse live dashboard preview"
        >
          <div className="pl-mock-head">
            <span className="pl-mock-dot" /><span className="pl-mock-dot" /><span className="pl-mock-dot" />
            <span className="pl-mock-title">QueuePulse · Live</span>
            <span className="pl-live-pill"><span className="pl-pulse-dot" /> CANTEEN LIVE</span>
          </div>

          <Float delay={0}>
            <div className="pl-mock-card">
              <div className="pl-mock-row">
                <div>
                  <p className="pl-mock-label">Live Queue</p>
                  <p className="pl-mock-big">12 orders</p>
                  <p className="pl-mock-sub"><Clock3 size={13} aria-hidden="true" /> Avg. waiting time · 4 min</p>
                </div>
                <span className="pl-queue-chip"><TrendingDown size={14} aria-hidden="true" /> Lighter than usual</span>
              </div>
              <div className="pl-queue-bars" aria-hidden="true">
                {[10, 16, 22, 14, 26, 18, 12].map((h, i) => (
                  <motion.span
                    key={i}
                    className="pl-queue-bar"
                    style={{ height: h }}
                    animate={{ scaleY: [1, 1.35, 1] }}
                    transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.18, ease: 'easeInOut' }}
                  />
                ))}
              </div>
            </div>
          </Float>

          <Float delay={0.6}>
            <div className="pl-mock-card">
              <p className="pl-mock-label">Pickup Slots · Today</p>
              <ul className="pl-slot-list">
                <li><span>1:00 PM – 1:15 PM</span><span className="pl-tag pl-tag-red">FULL</span></li>
                <li><span>1:15 PM – 1:30 PM</span><span className="pl-tag pl-tag-green">AVAILABLE</span></li>
                <li><span>1:30 PM – 1:45 PM</span><span className="pl-tag pl-tag-green">AVAILABLE</span></li>
              </ul>
            </div>
          </Float>

          <Float delay={1.1}>
            <div className="pl-mock-card pl-ready-card">
              <span className="pl-ready-icon" aria-hidden="true"><Bell size={16} /></span>
              <div>
                <p className="pl-mock-label">Order #QP1042</p>
                <p className="pl-mock-strong">Your food is ready!</p>
              </div>
              <span className="pl-tag pl-tag-green"><CheckCircle2 size={13} aria-hidden="true" /> READY</span>
            </div>
          </Float>

          <Float delay={1.6}>
            <div className="pl-mock-card pl-food-mini">
              <img
                src={HERO_FOOD_IMAGE.src}
                alt={HERO_FOOD_IMAGE.alt}
                loading="lazy"
                onError={(e) => { e.currentTarget.style.display = 'none' }}
              />
              <div>
                <p className="pl-mock-strong">Paneer Sandwich</p>
                <p className="pl-mock-sub">₹60 · 6 min prep</p>
              </div>
              <span className="pl-tag pl-tag-orange"><Flame size={13} aria-hidden="true" /> Popular</span>
            </div>
          </Float>

          <p className="pl-mock-foot">DEMO DATA · {queueCount} orders booked across today’s slots</p>
        </motion.div>
      </div>
    </section>
  )
}
