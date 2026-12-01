import React from 'react'
import { Zap } from 'lucide-react'

export default function Footer({ onLogin, onRegister, onGoSection }) {
  const cols = [
    {
      title: 'Product',
      links: [
        { label: 'Features', action: () => onGoSection('features') },
        { label: 'How It Works', action: () => onGoSection('how-it-works') },
        { label: 'Smart Kitchen', action: () => onGoSection('smart-kitchen') },
        { label: 'Menu', action: () => onGoSection('menu') },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'About Us', action: () => onGoSection('about') },
        { label: 'Contact', action: () => onGoSection('about') },
        { label: 'Privacy Policy', action: () => onGoSection('about') },
        { label: 'Terms & Conditions', action: () => onGoSection('about') },
      ],
    },
    {
      title: 'Account',
      links: [
        { label: 'Login', action: () => onLogin('student') },
        { label: 'Sign Up', action: () => onRegister('student') },
      ],
    },
  ]

  return (
    <footer className="pl-footer">
      <div className="pl-wrap pl-footer-grid">
        <div>
          <p className="pl-brand"><span className="pl-brand-mark" aria-hidden="true"><Zap size={18} strokeWidth={2.5} /></span><span>QUEUE<span className="pl-brand-accent">PULSE</span></span></p>
          <p className="pl-muted-text" style={{ marginTop: 12 }}>
            Making campus food experiences smarter, faster, and simpler.
          </p>
        </div>
        {cols.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h3 className="pl-footer-title">{col.title}</h3>
            <ul className="pl-footer-links">
              {col.links.map((l) => (
                <li key={l.label}><button onClick={l.action}>{l.label}</button></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="pl-wrap pl-footer-bottom">
        <p>© 2026 QueuePulse. All rights reserved.</p>
        <p>Smart campus canteen OS · React + Vite + Supabase (Postgres)</p>
      </div>
    </footer>
  )
}
