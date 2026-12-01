import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Flame, Plus } from 'lucide-react'
import { FOOD_IMAGES } from './images.js'

// Product images come from ./images.js so the user's ChatGPT images can be
// swapped in per product (match each image to the food it actually shows)
// by editing one file. Until their direct URLs arrive, Unsplash fallbacks
// are used — a failed photo shows a gradient placeholder, never a broken image.
const FOODS = [
  { id: 'samosa', name: 'Crispy Samosa', price: 20, badge: 'Bestseller', img: FOOD_IMAGES.samosa.src, alt: FOOD_IMAGES.samosa.alt, available: true },
  { id: 'burger', name: 'Veg Burger', price: 50, badge: 'Popular', img: FOOD_IMAGES.burger.src, alt: FOOD_IMAGES.burger.alt, available: true },
  { id: 'coffee', name: 'Cold Coffee', price: 40, badge: 'Popular', img: FOOD_IMAGES.coffee.src, alt: FOOD_IMAGES.coffee.alt, available: true },
  { id: 'sandwich', name: 'Paneer Sandwich', price: 60, badge: 'Bestseller', img: FOOD_IMAGES.sandwich.src, alt: FOOD_IMAGES.sandwich.alt, available: true },
]

function FoodImage({ food }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <div className="pl-food-fallback" aria-hidden="true">
        <span>{food.name.charAt(0)}</span>
      </div>
    )
  }
  return <img src={food.img} alt={food.alt} loading="lazy" onError={() => setFailed(true)} />
}

export default function FeaturedFood({ user, onLogin, onGoDashboard, onExploreMenu }) {
  const addToOrder = () => (user ? onGoDashboard() : onLogin('student'))
  return (
    <section id="menu" className="pl-section" aria-labelledby="food-heading">
      <div className="pl-wrap">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.55 }}
        >
          <p className="pl-section-label">FEATURED FOOD</p>
          <h2 id="food-heading" className="pl-section-title">Your Favorites, Just a Tap Away.</h2>
          <p className="pl-section-sub">The canteen’s most-ordered plates — ready to add to your order.</p>
        </motion.div>
        <div className="pl-food-grid">
          {FOODS.map((f, i) => (
            <motion.article
              key={f.id}
              className="pl-food-card"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: i * 0.07 }}
              whileHover={{ y: -6 }}
            >
              <div className="pl-food-img">
                <FoodImage food={f} />
                <span className="pl-tag pl-tag-orange"><Flame size={13} aria-hidden="true" /> {f.badge}</span>
              </div>
              <div className="pl-food-body">
                <div className="pl-food-row">
                  <h3>{f.name}</h3>
                  <span className="pl-food-price">₹{f.price}</span>
                </div>
                <p className="pl-food-avail"><span className="pl-avail-dot" /> Available now</p>
                <button className="pl-btn pl-btn-primary pl-btn-block" onClick={addToOrder}>
                  <Plus size={16} aria-hidden="true" /> Add to Order
                </button>
              </div>
            </motion.article>
          ))}
        </div>
        <div className="pl-center" style={{ marginTop: 28 }}>
          <button className="pl-btn pl-btn-outline pl-btn-lg" onClick={onExploreMenu}>
            Explore Full Menu
          </button>
        </div>
      </div>
    </section>
  )
}
