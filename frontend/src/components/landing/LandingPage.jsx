import React from 'react'
import Navbar from './Navbar.jsx'
import Hero from './Hero.jsx'
import LiveStatus from './LiveStatus.jsx'
import HowItWorks from './HowItWorks.jsx'
import FeaturedFood from './FeaturedFood.jsx'
import Features from './Features.jsx'
import SmartKitchen from './SmartKitchen.jsx'
import Analytics from './Analytics.jsx'
import Benefits from './Benefits.jsx'
import FAQ from './FAQ.jsx'
import CTA from './CTA.jsx'
import Footer from './Footer.jsx'

function scrollTo(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/**
 * Premium landing page — root view of the app.
 * Landing first: visitors see this page, then Sign Up / Login (a dedicated
 * auth page), then their role dashboard. Existing auth and app logic in
 * App.jsx / Login.jsx / dashboards is untouched by this composition.
 */
export default function LandingPage({ onLogin, onRegister, slots, user, onGoDashboard }) {
  const exploreMenu = () => (user ? onGoDashboard() : onLogin('student'))
  const exploreFeatures = () => scrollTo('features')

  return (
    <div className="pl-page min-h-screen">
      <Navbar onLogin={onLogin} onRegister={onRegister} user={user} onGoDashboard={onGoDashboard} />
      <main>
        <Hero onLogin={onLogin} onRegister={onRegister} user={user} onGoDashboard={onGoDashboard} slots={slots} />
        <LiveStatus slots={slots} />
        <HowItWorks />
        <FeaturedFood user={user} onLogin={onLogin} onGoDashboard={onGoDashboard} onExploreMenu={exploreMenu} />
        <Features />
        <SmartKitchen onExplore={exploreFeatures} />
        <Analytics slots={slots} />
        <Benefits />
        <FAQ />
        <CTA onRegister={onRegister} onExplore={exploreFeatures} />
      </main>
      <Footer onLogin={onLogin} onRegister={onRegister} onGoSection={scrollTo} />
    </div>
  )
}
