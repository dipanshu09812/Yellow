// Seeded demo data. All names / figures are fictional.
// The app runs on this data when Supabase is not configured.

export const CATEGORIES = [
  { id: 'snacks', name: 'Snacks', description: 'Quick bites between classes' },
  { id: 'main', name: 'Main Course', description: 'Filling lunch plates' },
  { id: 'beverages', name: 'Beverages', description: 'Hot and cold drinks' },
  { id: 'healthy', name: 'Healthy', description: 'Light and fresh options' }
]

export const MENU_ITEMS = [
  { id: 'samosa', name: 'Samosa', description: 'Crispy pastry, spiced potato filling. Served with chutney.', categoryId: 'snacks', price: 25, stock: 180, prepTime: 5, isAvailable: true, popularity: 98, emoji: '🥟' },
  { id: 'burger', name: 'Veg Burger', description: 'Crunchy veg patty, cheese, house sauce, soft bun.', categoryId: 'snacks', price: 79, stock: 90, prepTime: 8, isAvailable: true, popularity: 91, emoji: '🍔' },
  { id: 'sandwich', name: 'Grilled Sandwich', description: 'Triple-layer veg sandwich, grilled to order.', categoryId: 'snacks', price: 59, stock: 110, prepTime: 7, isAvailable: true, popularity: 86, emoji: '🥪' },
  { id: 'cold-coffee', name: 'Cold Coffee', description: 'Chilled coffee, milk and a hint of chocolate.', categoryId: 'beverages', price: 69, stock: 140, prepTime: 4, isAvailable: true, popularity: 89, emoji: '🥤' },
  { id: 'thali', name: 'Veg Thali', description: 'Dal, sabzi, rice, roti, salad and curd.', categoryId: 'main', price: 99, stock: 70, prepTime: 12, isAvailable: true, popularity: 84, emoji: '🍛' },
  { id: 'wrap', name: 'Paneer Wrap', description: 'Spiced paneer, onions and mint chutney in a soft wrap.', categoryId: 'main', price: 89, stock: 65, prepTime: 9, isAvailable: true, popularity: 82, emoji: '🌯' },
  { id: 'dosa', name: 'Masala Dosa', description: 'Crisp dosa, potato masala, sambar and chutney.', categoryId: 'main', price: 69, stock: 80, prepTime: 10, isAvailable: true, popularity: 88, emoji: '🥞' },
  { id: 'chole', name: 'Chole Bhature', description: 'Spicy chickpeas with fluffy bhature.', categoryId: 'main', price: 89, stock: 55, prepTime: 11, isAvailable: true, popularity: 80, emoji: '🍲' },
  { id: 'pasta', name: 'White Sauce Pasta', description: 'Creamy pasta with veggies and herbs.', categoryId: 'main', price: 99, stock: 45, prepTime: 12, isAvailable: true, popularity: 78, emoji: '🍝' },
  { id: 'fruit-bowl', name: 'Fruit Bowl', description: 'Seasonal fruits, honey and granola.', categoryId: 'healthy', price: 49, stock: 60, prepTime: 3, isAvailable: true, popularity: 72, emoji: '🍓' },
  { id: 'chai', name: 'Masala Chai', description: 'Slow-brewed chai with ginger and cardamom.', categoryId: 'beverages', price: 20, stock: 200, prepTime: 3, isAvailable: true, popularity: 93, emoji: '☕' },
  { id: 'juice', name: 'Orange Juice', description: 'Freshly squeezed oranges, no added sugar.', categoryId: 'beverages', price: 49, stock: 75, prepTime: 3, isAvailable: true, popularity: 70, emoji: '🍊' }
]

export const INITIAL_SLOTS = [
  { id: 'slot-1230', label: '12:30–12:45 PM', start: '12:30', end: '12:45', capacity: 30, booked: 18 },
  { id: 'slot-1245', label: '12:45–1:00 PM', start: '12:45', end: '1:00', capacity: 30, booked: 24 },
  { id: 'slot-1300', label: '1:00–1:15 PM', start: '1:00', end: '1:15', capacity: 30, booked: 27 },
  { id: 'slot-1315', label: '1:15–1:30 PM', start: '1:15', end: '1:30', capacity: 30, booked: 22 },
  { id: 'slot-1330', label: '1:30–1:45 PM', start: '1:30', end: '1:45', capacity: 30, booked: 12 },
  { id: 'slot-1345', label: '1:45–2:00 PM', start: '1:45', end: '2:00', capacity: 30, booked: 5 },
  { id: 'slot-1400', label: '2:00–2:15 PM', start: '2:00', end: '2:15', capacity: 30, booked: 3 }
]

export const DEMO_USERS = [
  { id: 'u-student', name: 'Demo Student', email: 'student@queuepulse.demo', password: 'demo1234', studentId: 'STU-2026-001', role: 'student' },
  { id: 'u-kitchen', name: 'Demo Kitchen', email: 'kitchen@queuepulse.demo', password: 'demo1234', studentId: '', role: 'kitchen' },
  { id: 'u-admin', name: 'Demo Admin', email: 'admin@queuepulse.demo', password: 'demo1234', studentId: '', role: 'admin' }
]

export const INITIAL_ORDERS = [
  { id: 'o-1', token: 'QP-1036', studentName: 'Demo Student', items: [{ menuItemId: 'samosa', name: 'Samosa', price: 25, qty: 2 }, { menuItemId: 'cold-coffee', name: 'Cold Coffee', price: 69, qty: 1 }], total: 119, slotId: 'slot-1300', slotLabel: '1:00–1:15 PM', status: 'PREPARING', createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(), history: [{ status: 'PLACED', at: new Date(Date.now() - 1000 * 60 * 18).toISOString() }, { status: 'ACCEPTED', at: new Date(Date.now() - 1000 * 60 * 14).toISOString() }, { status: 'PREPARING', at: new Date(Date.now() - 1000 * 60 * 9).toISOString() }] },
  { id: 'o-2', token: 'QP-1037', studentName: 'Demo Student', items: [{ menuItemId: 'burger', name: 'Veg Burger', price: 79, qty: 1 }], total: 79, slotId: 'slot-1300', slotLabel: '1:00–1:15 PM', status: 'ACCEPTED', createdAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(), history: [{ status: 'PLACED', at: new Date(Date.now() - 1000 * 60 * 12).toISOString() }, { status: 'ACCEPTED', at: new Date(Date.now() - 1000 * 60 * 8).toISOString() }] },
  { id: 'o-3', token: 'QP-1038', studentName: 'Demo Student', items: [{ menuItemId: 'dosa', name: 'Masala Dosa', price: 69, qty: 1 }, { menuItemId: 'chai', name: 'Masala Chai', price: 20, qty: 1 }], total: 89, slotId: 'slot-1315', slotLabel: '1:15–1:30 PM', status: 'PLACED', createdAt: new Date(Date.now() - 1000 * 60 * 6).toISOString(), history: [{ status: 'PLACED', at: new Date(Date.now() - 1000 * 60 * 6).toISOString() }] },
  { id: 'o-4', token: 'QP-1039', studentName: 'Demo Student', items: [{ menuItemId: 'thali', name: 'Veg Thali', price: 99, qty: 1 }], total: 99, slotId: 'slot-1315', slotLabel: '1:15–1:30 PM', status: 'READY', createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(), history: [{ status: 'PLACED', at: new Date(Date.now() - 1000 * 60 * 25).toISOString() }, { status: 'ACCEPTED', at: new Date(Date.now() - 1000 * 60 * 20).toISOString() }, { status: 'PREPARING', at: new Date(Date.now() - 1000 * 60 * 15).toISOString() }, { status: 'READY', at: new Date(Date.now() - 1000 * 60 * 3).toISOString() }] },
  { id: 'o-5', token: 'QP-1040', studentName: 'Demo Student', items: [{ menuItemId: 'samosa', name: 'Samosa', price: 25, qty: 4 }], total: 100, slotId: 'slot-1245', slotLabel: '12:45–1:00 PM', status: 'COLLECTED', createdAt: new Date(Date.now() - 1000 * 60 * 55).toISOString(), history: [{ status: 'PLACED', at: new Date(Date.now() - 1000 * 60 * 55).toISOString() }, { status: 'COLLECTED', at: new Date(Date.now() - 1000 * 60 * 30).toISOString() }] }
]

// Deterministic 30-day synthetic history (seeded PRNG, no randomness at runtime).
export function generateHistory30Days() {
  let seed = 42
  const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 }
  const days = []
  const itemTotals = {}
  MENU_ITEMS.forEach((m) => { itemTotals[m.id] = 0 })
  let totalOrders = 0
  let totalRevenue = 0
  for (let d = 29; d >= 0; d--) {
    const date = new Date()
    date.setDate(date.getDate() - d)
    const weekday = date.getDay()
    const weekend = weekday === 0 || weekday === 6
    const orders = weekend ? 90 + Math.floor(rand() * 40) : 190 + Math.floor(rand() * 70)
    let revenue = 0
    MENU_ITEMS.forEach((m) => {
      const qty = Math.floor(orders * (m.popularity / 100) * (0.25 + rand() * 0.35))
      itemTotals[m.id] += qty
      revenue += qty * m.price
    })
    totalOrders += orders
    totalRevenue += revenue
    days.push({ date: date.toISOString().slice(0, 10), orders, revenue })
  }
  return { days, itemTotals, totalOrders, totalRevenue }
}

export const FORECAST_TOMORROW = [
  { name: 'Samosa', predicted: 120, confidence: 92 },
  { name: 'Cold Coffee', predicted: 90, confidence: 88 },
  { name: 'Veg Burger', predicted: 75, confidence: 85 },
  { name: 'Masala Chai', predicted: 72, confidence: 84 },
  { name: 'Grilled Sandwich', predicted: 60, confidence: 81 },
  { name: 'Masala Dosa', predicted: 55, confidence: 79 }
]

export const COOK_AHEAD = [
  { slot: '1:00–1:15 PM', item: 'Samosa', expected: 35, prepareNow: 25 },
  { slot: '1:00–1:15 PM', item: 'Cold Coffee', expected: 22, prepareNow: 18 },
  { slot: '1:15–1:30 PM', item: 'Veg Burger', expected: 18, prepareNow: 12 }
]
