/**
 * Dharma Chef — Food Delivery backend API + static host.
 *
 * Runs an Express API under /api and serves the built frontend (../dist) with
 * an SPA fallback, so one process serves the whole app.
 *
 * DEMO MODE disclosures:
 *  - Persistence: embedded JSON database at backend/data/db.json (no external
 *    SQL service is configured in this environment).
 *  - Delivery tracking: simulated status timeline with timestamps; there is NO
 *    GPS/live-location integration.
 */
import express from 'express'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'
import { ensureSeed } from './db.js'
import authRoutes from './routes/auth.js'
import catalogRoutes from './routes/catalog.js'
import orderRoutes from './routes/orders.js'
import adminRoutes from './routes/admin.js'
import reviewRoutes from './routes/reviews.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DIST = path.join(__dirname, '..', 'dist')
const PORT = Number(process.env.PORT || process.env.DHARMA_API_PORT || 8787)

async function main() {
  await ensureSeed()

  const app = express()
  app.disable('x-powered-by')
  app.use(express.json({ limit: '1mb' }))

  app.use('/api/auth', authRoutes)
  app.use('/api', catalogRoutes)      // /api/categories, /api/foods, /api/cart
  app.use('/api/orders', orderRoutes)
  app.use('/api/admin', adminRoutes)
  app.use('/api/reviews', reviewRoutes)

  app.get('/api/health', (_req, res) => res.json({ ok: true, mode: 'demo' }))

  // Static frontend (production build)
  if (fs.existsSync(DIST)) {
    app.use(express.static(DIST))
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) return next()
      res.sendFile(path.join(DIST, 'index.html'))
    })
  }

  // Error handler — never fake success; surface the underlying reason in dev
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    console.error('[api] unhandled error:', err)
    const status = err && (err.status || err.statusCode) ? Number(err.status || err.statusCode) : 500
    if (status === 400 && /json|body/i.test(String(err.type || '') + String(err.message || ''))) {
      return res.status(400).json({ error: 'Invalid JSON body.' })
    }
    const detail = process.env.NODE_ENV === 'production' ? '' : ` (${err && err.message ? err.message : 'unknown'})`
    res.status(status).json({ error: status >= 500 ? `Internal server error.${detail}` : (err && err.message) || 'Request failed.' })
  })

  app.listen(PORT, () => {
    console.log(`Dharma Chef API listening on http://127.0.0.1:${PORT} (demo mode)`)
  })
}

main().catch(err => {
  console.error('Fatal backend startup error:', err)
  process.exit(1)
})
