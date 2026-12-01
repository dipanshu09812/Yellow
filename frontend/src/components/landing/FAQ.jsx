import React, { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'

const QA = [
  { q: 'What is QueuePulse?', a: 'QueuePulse is a smart campus canteen operating system. Students order ahead and reserve a 15-minute pickup slot, the kitchen cooks to demand, and admins run the canteen on live analytics — so the queue never forms in the first place.' },
  { q: 'How can I order food?', a: 'Sign up with your name, email and password, browse the live menu, add food to your cart, pick a pickup slot and confirm. You get a digital token like QP-1042 for collection.' },
  { q: 'How do pickup slots work?', a: 'Each 15-minute slot has a fixed capacity (30 orders). You choose a slot when you order, and the kitchen prepares your food for that window. Capacity is enforced on the server, not just in the app.' },
  { q: 'What happens when a slot is full?', a: 'The order is refused for that slot and the next available slot is suggested automatically — for example, if 1:00–1:15 PM is full, 1:15–1:30 PM is offered instead.' },
  { q: 'Can I track my order?', a: 'Yes. Your order moves PLACED → ACCEPTED → PREPARING → READY → COLLECTED, and you see every status update live, with a notification when your food is ready.' },
  { q: 'Can I cancel my order?', a: 'Yes, while it is still PLACED or ACCEPTED. Cancelling releases your pickup slot capacity so another student can use it.' },
  { q: 'Is online payment supported?', a: 'Not yet. The current version is order-and-collect at the counter (pay on pickup). Online payments are on the roadmap for a future version.' },
]

export default function FAQ() {
  const [open, setOpen] = useState(0)
  const reduce = useReducedMotion()

  return (
    <section id="faq" className="pl-section" aria-labelledby="faq-heading">
      <div className="pl-wrap pl-faq-wrap">
        <motion.div
          className="pl-center"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.55 }}
        >
          <p className="pl-section-label">FAQ</p>
          <h2 id="faq-heading" className="pl-section-title">Frequently Asked Questions</h2>
        </motion.div>
        <div className="pl-faq-list">
          {QA.map((item, i) => {
            const isOpen = open === i
            return (
              <div key={item.q} className={`pl-faq-item ${isOpen ? 'pl-faq-open' : ''}`}>
                <button
                  className="pl-faq-q"
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${i}`}
                >
                  <span>{item.q}</span>
                  <ChevronDown size={18} aria-hidden="true" className={isOpen ? 'pl-faq-chevron-open' : ''} />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-panel-${i}`}
                      className="pl-faq-a"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: reduce ? 0 : 0.25 }}
                    >
                      <p>{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
