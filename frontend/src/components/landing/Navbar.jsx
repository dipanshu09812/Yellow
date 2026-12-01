import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { LogIn, Menu, X, Zap } from 'lucide-react'

const LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'features', label: 'Features' },
  { id: 'smart-kitchen', label: 'Smart Kitchen' },
  { id: 'about', label: 'About' },
]

export default function Navbar({ onLogin, onRegister, user, onGoDashboard }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id) })
      },
      { rootMargin: '-40% 0px -55% 0px' }
    )
    LINKS.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  function goTo(id) {
    const wasOpen = open
    setOpen(false)
    setActive(id)
    const scroll = () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    // When the mobile menu is open it still covers the top of the page
    // while it animates closed — wait for it to finish before scrolling,
    // otherwise the target section lands underneath the menu.
    if (wasOpen) setTimeout(scroll, 260)
    else scroll()
  }

  return (
    <header className={`pl-nav ${scrolled ? 'pl-nav-scrolled' : ''}`}>
      <div className="pl-nav-inner">
        <button className="pl-brand" onClick={() => goTo('home')} aria-label="QueuePulse home">
          <span className="pl-brand-mark" aria-hidden="true"><Zap size={18} strokeWidth={2.5} /></span>
          <span>QUEUE<span className="pl-brand-accent">PULSE</span></span>
        </button>

        <nav className="pl-nav-links" aria-label="Primary">
          {LINKS.map((l) => (
            <button
              key={l.id}
              className={`pl-nav-link ${active === l.id ? 'pl-nav-link-active' : ''}`}
              onClick={() => goTo(l.id)}
              aria-current={active === l.id ? 'true' : undefined}
            >
              {l.label}
            </button>
          ))}
        </nav>

        <div className="pl-nav-actions">
          {user ? (
            <button className="pl-btn pl-btn-primary" onClick={onGoDashboard}>
              Go to dashboard
            </button>
          ) : (
            <>
              <button className="pl-btn pl-btn-outline" onClick={() => onLogin('student')}>
                <LogIn size={16} aria-hidden="true" /> Login
              </button>
              <button className="pl-btn pl-btn-primary" onClick={() => onRegister('student')}>
                Sign Up
              </button>
            </>
          )}
          <button
            className="pl-nav-toggle"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            className="pl-mobile-menu"
            aria-label="Mobile"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
          >
            {LINKS.map((l) => (
              <button key={l.id} className="pl-mobile-link" onClick={() => goTo(l.id)}>
                {l.label}
              </button>
            ))}
            {user ? (
              <button className="pl-btn pl-btn-primary pl-mobile-cta" onClick={onGoDashboard}>
                Go to dashboard
              </button>
            ) : (
              <>
                <button className="pl-btn pl-btn-outline pl-mobile-cta" onClick={() => { setOpen(false); onLogin('student') }}>
                  Login
                </button>
                <button className="pl-btn pl-btn-primary pl-mobile-cta" onClick={() => { setOpen(false); onRegister('student') }}>
                  Sign Up
                </button>
              </>
            )}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
