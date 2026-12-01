import React from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Sparkles } from 'lucide-react'

export default function CTA({ onRegister, onExplore }) {
  return (
    <section className="pl-section" aria-labelledby="cta-heading">
      <div className="pl-wrap">
        <motion.div
          className="pl-cta"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.55 }}
        >
          <div className="pl-cta-glow" aria-hidden="true" />
          <Sparkles size={22} aria-hidden="true" className="pl-cta-icon" />
          <h2 id="cta-heading">Your Break Is Too Valuable To Waste.</h2>
          <p>Join the smarter campus food experience. Order ahead, skip the queue, and enjoy your break.</p>
          <div className="pl-hero-ctas pl-cta-btns">
            <button className="pl-btn pl-btn-primary pl-btn-lg" onClick={() => onRegister('student')}>
              Get Started Now <ArrowRight size={17} aria-hidden="true" />
            </button>
            <button className="pl-btn pl-btn-outline pl-btn-lg" onClick={onExplore}>
              Explore Features
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
