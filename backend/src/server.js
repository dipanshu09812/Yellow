import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import authRoutes from './routes/auth.js'
import menuRoutes from './routes/menu.js'
import orderRoutes from './routes/orders.js'
import slotRoutes from './routes/slots.js'
import inventoryRoutes from './routes/inventory.js'
import analyticsRoutes from './routes/analytics.js'
import forecastRoutes from './routes/forecast.js'
import { supabaseConfigured } from './lib/supabase.js'

const app = express()
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }))
app.use(express.json())

app.get('/health', (req, res) => res.json({ ok: true, service: 'queuepulse-backend', supabaseConfigured }))

// PRD API — base URL /api/v1
app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/menu', menuRoutes)
app.use('/api/v1/orders', orderRoutes)
app.use('/api/v1/slots', slotRoutes)
app.use('/api/v1/inventory', inventoryRoutes)
app.use('/api/v1/analytics', analyticsRoutes)
app.use('/api/v1/forecast', forecastRoutes)

// Error handler — always JSON, never a stack trace to the client.
app.use((err, req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: err.message || 'Internal server error' })
})

const PORT = Number(process.env.PORT || 4000)
app.listen(PORT, () => {
  console.log(`QueuePulse backend listening on http://localhost:${PORT} (Supabase configured: ${supabaseConfigured})`)
})
