import { Router } from 'express'
import { getDb, saveDb } from '../db.js'
import { requireUser } from '../auth.js'
import { withRating } from './reviews.js'

const r = Router()

// ─── Categories & food catalogue (public browsing) ───────────────────────────

r.get('/categories', (req, res) => {
  const db = getDb()
  res.json({ categories: db.categories })
})

r.get('/foods', (req, res) => {
  const db = getDb()
  const search = String(req.query.search || '').trim().toLowerCase()
  const category = String(req.query.category || '').trim()
  const veg = req.query.veg

  let list = db.foods.filter(f => f.available !== false)
  if (category && category !== 'all') list = list.filter(f => f.category === category)
  if (veg === '1' || veg === 'true') list = list.filter(f => f.veg === true)
  if (veg === '0' || veg === 'false') list = list.filter(f => f.veg !== true)
  if (search) {
    list = list.filter(f =>
      f.name.toLowerCase().includes(search) ||
      (f.description || '').toLowerCase().includes(search) ||
      (f.tags || []).some(t => String(t).toLowerCase().includes(search))
    )
  }
  res.json({ foods: list.map(f => withRating(db, f)), total: list.length })
})

r.get('/foods/:id', (req, res) => {
  const db = getDb()
  const food = db.foods.find(f => f.id === req.params.id)
  if (!food) return res.status(404).json({ error: 'Food item not found.' })
  const category = db.categories.find(c => c.id === food.category) || null
  const reviews = (db.reviews || [])
    .filter(rv => rv.foodId === food.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map(rv => ({
      id: rv.id,
      foodId: rv.foodId,
      foodName: food.name,
      userId: rv.userId,
      userName: rv.userName,
      rating: rv.rating,
      text: rv.text,
      createdAt: rv.createdAt,
      updatedAt: rv.updatedAt,
    }))
  res.json({ food: withRating(db, food), category, reviews })
})

// ─── Server-side cart for the signed-in customer ─────────────────────────────

function readCart(db, userId) {
  const items = db.carts[userId] || []
  // keep only existing foods, clamp quantities; pass through customization
  const cleaned = []
  for (const it of items) {
    const f = db.foods.find(x => x.id === it.foodId)
    if (!f || !Number.isInteger(it.qty) || it.qty <= 0) continue
    const qty = Math.min(it.qty, 20)
    // For multi-customization: each customization variant is a separate cart entry
    // We key by foodId+custKey so the same food with different customizations stacks as separate lines
    const custKey = it.custKey || ''
    const existing = cleaned.find(c => c.foodId === it.foodId && (c.custKey || '') === custKey)
    if (existing) existing.qty = Math.min(existing.qty + qty, 20)
    else cleaned.push({ foodId: it.foodId, qty, customization: it.customization || null, custKey })
  }
  return cleaned
}

function cartView(db, userId) {
  const items = readCart(db, userId).map(it => {
    const f = db.foods.find(x => x.id === it.foodId)
    const addOnTotal = it.customization?.addOnTotal ?? 0
    const unitPrice = f.price + addOnTotal
    return {
      foodId: f.id,
      name: f.name,
      price: f.price,
      image: f.image,
      veg: f.veg,
      restaurant: f.restaurant,
      qty: it.qty,
      lineTotal: unitPrice * it.qty,
      available: f.available !== false,
      customization: it.customization || null,
      custKey: it.custKey || '',
    }
  })
  const subtotal = items.reduce((s, i) => s + i.lineTotal, 0)
  const deliveryFee = items.length === 0 || subtotal >= 499 ? 0 : 39
  return { items, subtotal, deliveryFee, total: subtotal + deliveryFee }
}

r.get('/cart', requireUser, (req, res) => {
  res.json({ cart: cartView(getDb(), req.user.id) })
})

r.put('/cart', requireUser, (req, res) => {
  const db = getDb()
  const raw = Array.isArray(req.body?.items) ? req.body.items : null
  if (!raw) return res.status(400).json({ error: 'items array is required.' })
  const cleaned = []
  for (const it of raw) {
    if (!it || typeof it.foodId !== 'string') continue
    const qty = Number(it.qty)
    if (!Number.isInteger(qty) || qty < 0) continue
    if (qty === 0) continue
    const f = db.foods.find(x => x.id === it.foodId)
    if (!f) continue
    // accept customization payload (validated shape from client)
    const customization = it.customization && typeof it.customization === 'object'
      ? { chosen: Array.isArray(it.customization.chosen) ? it.customization.chosen : [], addOnTotal: Number(it.customization.addOnTotal) || 0, specialInstructions: String(it.customization.specialInstructions || '') }
      : null
    const custKey = it.custKey || ''
    const ex = cleaned.find(c => c.foodId === f.id && (c.custKey || '') === custKey)
    if (ex) ex.qty = Math.min(ex.qty + qty, 20)
    else cleaned.push({ foodId: f.id, qty: Math.min(qty, 20), customization, custKey })
  }
  db.carts[req.user.id] = cleaned
  saveDb()
  res.json({ cart: cartView(db, req.user.id) })
})

export default r
