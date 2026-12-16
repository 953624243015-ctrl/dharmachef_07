import { Router } from 'express'
import { getDb, saveDb, uid } from '../db.js'
import { requireAdmin, str } from '../auth.js'
import { STATUSES, orderView } from './orders.js'
import { withRating } from './reviews.js'

const r = Router()
r.use(requireAdmin)

// ─── Orders management ────────────────────────────────────────────────────────

r.get('/orders', (req, res) => {
  const db = getDb()
  const status = String(req.query.status || 'all')
  let list = db.orders.slice()
  if (status === 'active') list = list.filter(o => !['DELIVERED', 'CANCELLED'].includes(o.status))
  else if (status === 'completed') list = list.filter(o => o.status === 'DELIVERED')
  else if (status === 'cancelled') list = list.filter(o => o.status === 'CANCELLED')
  else if (status !== 'all') list = list.filter(o => o.status === status)
  list.sort((a, b) => new Date(b.placedAt) - new Date(a.placedAt))
  res.json({ orders: list.map(o => orderView(db, o)) })
})

r.get('/orders/:id', (req, res) => {
  const db = getDb()
  const order = db.orders.find(o => o.id === req.params.id || o.code === req.params.id)
  if (!order) return res.status(404).json({ error: 'Order not found.' })
  res.json({ order: orderView(db, order) })
})

r.patch('/orders/:id', (req, res) => {
  const db = getDb()
  const admin = db.admins.find(a => a.id === req.admin.id)
  const order = db.orders.find(o => o.id === req.params.id || o.code === req.params.id)
  if (!order) return res.status(404).json({ error: 'Order not found.' })

  const action = str(req.body?.action)

  if (action === 'accept') {
    if (order.status !== 'PLACED') return res.status(409).json({ error: 'Only newly placed orders can be accepted.' })
    order.status = 'CONFIRMED'
    db.history.push({ orderId: order.id, status: 'CONFIRMED', at: new Date().toISOString(), by: admin?.name || 'admin', note: 'Order accepted by restaurant.' })
    saveDb()
    return res.json({ order: orderView(db, order) })
  }

  if (action === 'reject') {
    if (['DELIVERED', 'CANCELLED'].includes(order.status)) return res.status(409).json({ error: 'This order is already closed.' })
    const reason = str(req.body?.reason) || 'Rejected by restaurant.'
    order.status = 'CANCELLED'
    order.cancelledAt = new Date().toISOString()
    order.cancelReason = reason
    db.history.push({ orderId: order.id, status: 'CANCELLED', at: order.cancelledAt, by: admin?.name || 'admin', note: reason })
    saveDb()
    return res.json({ order: orderView(db, order) })
  }

  if (action === 'status') {
    const status = str(req.body?.status)
    if (!STATUSES.includes(status)) {
      return res.status(400).json({ error: `status must be one of: ${STATUSES.join(', ')}` })
    }
    const currentIdx = STATUSES.indexOf(order.status)
    const nextIdx = STATUSES.indexOf(status)
    if (currentIdx === -1) return res.status(409).json({ error: 'Closed (delivered/cancelled) orders cannot be updated.' })
    if (nextIdx !== currentIdx + 1) {
      return res.status(409).json({ error: 'Status must advance one step at a time through the pipeline.' })
    }
    order.status = status
    db.history.push({ orderId: order.id, status, at: new Date().toISOString(), by: admin?.name || 'admin', note: str(req.body?.note) || '' })
    saveDb()
    return res.json({ order: orderView(db, order) })
  }

  return res.status(400).json({ error: "action must be 'accept', 'reject' or 'status'." })
})

// ─── Food item CRUD + availability ───────────────────────────────────────────

function foodPayload(body, existing = {}) {
  const name = body?.name !== undefined ? str(body.name) : existing.name
  const description = body?.description !== undefined ? str(body.description) : existing.description
  const price = body?.price !== undefined ? Number(body.price) : existing.price
  const category = body?.category !== undefined ? str(body.category) : existing.category
  const veg = body?.veg !== undefined ? Boolean(body.veg) : existing.veg
  const available = body?.available !== undefined ? Boolean(body.available) : existing.available
  const prepTime = body?.prepTime !== undefined ? Number(body.prepTime) : existing.prepTime
  const image = body?.image !== undefined ? str(body.image) : existing.image
  return { name, description, price, category, veg, available, prepTime, image }
}

r.get('/foods', (req, res) => {
  const db = getDb()
  res.json({ foods: db.foods.map(f => withRating(db, f)) })
})

r.post('/foods', (req, res) => {
  const db = getDb()
  const p = foodPayload(req.body)
  if (p.name.length < 2) return res.status(400).json({ error: 'Food name must be at least 2 characters.' })
  if (!Number.isFinite(p.price) || p.price <= 0) return res.status(400).json({ error: 'Price must be a positive number.' })
  if (!db.categories.some(c => c.id === p.category)) return res.status(400).json({ error: 'Unknown category.' })
  const food = {
    id: uid('f'),
    name: p.name,
    description: p.description,
    price: p.price,
    category: p.category,
    restaurant: 'Dharma Kitchen',
    image: p.image || null,
    veg: p.veg === true,
    available: p.available !== false,
    prepTime: Number.isFinite(p.prepTime) && p.prepTime > 0 ? p.prepTime : 15,
    tags: Array.isArray(req.body?.tags) ? req.body.tags.map(String) : [],
  }
  db.foods.push(food)
  saveDb()
  res.status(201).json({ food: withRating(db, food) })
})

r.patch('/foods/:id', (req, res) => {
  const db = getDb()
  const food = db.foods.find(f => f.id === req.params.id)
  if (!food) return res.status(404).json({ error: 'Food item not found.' })
  const p = foodPayload(req.body, food)
  if (p.name.length < 2) return res.status(400).json({ error: 'Food name must be at least 2 characters.' })
  if (!Number.isFinite(p.price) || p.price <= 0) return res.status(400).json({ error: 'Price must be a positive number.' })
  if (!db.categories.some(c => c.id === p.category)) return res.status(400).json({ error: 'Unknown category.' })
  Object.assign(food, {
    name: p.name,
    description: p.description,
    price: p.price,
    category: p.category,
    veg: p.veg === true,
    available: p.available === true,
    prepTime: p.prepTime,
    image: p.image || null,
  })
  saveDb()
  res.json({ food: withRating(db, food) })
})

r.delete('/foods/:id', (req, res) => {
  const db = getDb()
  const idx = db.foods.findIndex(f => f.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Food item not found.' })
  const [removed] = db.foods.splice(idx, 1)
  // keep carts valid: remove item from every stored cart
  for (const userId of Object.keys(db.carts)) {
    db.carts[userId] = db.carts[userId].filter(i => i.foodId !== removed.id)
  }
  // keep reviews consistent: remove reviews of a deleted dish
  db.reviews = (db.reviews || []).filter(rv => rv.foodId !== removed.id)
  saveDb()
  res.json({ deleted: removed.id })
})

// ─── Ratings & reviews management ─────────────────────────────────────────────

r.get('/reviews', (req, res) => {
  const db = getDb()
  const foodId = String(req.query.foodId || '')
  let list = (db.reviews || []).slice()
  if (foodId) list = list.filter(rv => rv.foodId === foodId)
  list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  res.json({
    reviews: list.map(rv => {
      const food = db.foods.find(f => f.id === rv.foodId)
      return {
        id: rv.id,
        foodId: rv.foodId,
        foodName: food ? food.name : '(deleted dish)',
        userId: rv.userId,
        userName: rv.userName,
        rating: rv.rating,
        text: rv.text,
        createdAt: rv.createdAt,
        updatedAt: rv.updatedAt,
      }
    }),
  })
})

r.delete('/reviews/:id', (req, res) => {
  const db = getDb()
  const idx = (db.reviews || []).findIndex(rv => rv.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Review not found.' })
  const [removed] = db.reviews.splice(idx, 1)
  saveDb()
  res.json({ deleted: removed.id })
})

// ─── Customers & statistics ──────────────────────────────────────────────────

r.get('/customers', (req, res) => {
  const db = getDb()
  const customers = db.users.map(u => {
    const orders = db.orders.filter(o => o.userId === u.id)
    return {
      id: u.id, name: u.name, email: u.email, phone: u.phone || '',
      createdAt: u.createdAt,
      orderCount: orders.length,
      totalSpend: orders.filter(o => o.status !== 'CANCELLED').reduce((s, o) => s + o.total, 0),
    }
  })
  res.json({ customers })
})

r.get('/stats', (req, res) => {
  const db = getDb()
  const orders = db.orders
  const revenue = orders.filter(o => o.status !== 'CANCELLED').reduce((s, o) => s + o.total, 0)
  const byStatus = {}
  for (const o of orders) byStatus[o.status] = (byStatus[o.status] || 0) + 1

  const reviews = db.reviews || []
  const averageRating = reviews.length
    ? Math.round((reviews.reduce((s, rv) => s + Number(rv.rating || 0), 0) / reviews.length) * 10) / 10
    : null
  const topFoods = db.foods
    .map(f => {
      const list = reviews.filter(rv => rv.foodId === f.id)
      if (!list.length) return null
      const avg = Math.round((list.reduce((s, rv) => s + Number(rv.rating || 0), 0) / list.length) * 10) / 10
      return { id: f.id, name: f.name, avgRating: avg, reviewCount: list.length }
    })
    .filter(Boolean)
    .sort((a, b) => b.avgRating - a.avgRating || b.reviewCount - a.reviewCount)
    .slice(0, 5)

  res.json({
    stats: {
      totalOrders: orders.length,
      activeOrders: orders.filter(o => !['DELIVERED', 'CANCELLED'].includes(o.status)).length,
      completedOrders: byStatus.DELIVERED || 0,
      cancelledOrders: byStatus.CANCELLED || 0,
      revenue,
      customers: db.users.length,
      foodItems: db.foods.length,
      byStatus,
      reviewCount: reviews.length,
      averageRating,
      topFoods,
    }
  })
})

export default r
