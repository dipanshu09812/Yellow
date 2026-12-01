import React from 'react'
import LandingPage from './landing/LandingPage.jsx'

// Thin wrapper kept for the existing App.jsx import.
// The premium landing page lives in ./landing/ (Navbar, Hero, LiveStatus,
// HowItWorks, FeaturedFood, Features, SmartKitchen, Analytics, Benefits,
// FAQ, CTA, Footer) and is composed by LandingPage.
export default function Landing(props) {
  return <LandingPage {...props} />
}
