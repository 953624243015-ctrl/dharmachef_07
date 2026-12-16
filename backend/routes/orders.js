import { Router } from 'express'
import { getDb, saveDb, uid } from '../db.js'
import { requireUser, str, validPhone, validPincode } from '../auth.js'

const r = Router()

// Status pipeline shared with admin router
export const STATUSES = ['PLACED', 'CONFIRMED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY', 'DELIVERED']
export const STATUS_LABELS = {
  PLACED: 'Order Placed',
  CONFIRMED: 'Order Confirmed',
  PREPARING: 'Food Preparing',
  READY: 'Ready for Pickup',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
}

export const DELIVERY_FEE = 39
export const FREE_DELIVERY_ABOVE = 499
export const STEP_MINUTES = 12 // demo ETA model: each pipeline step adds ~12 min

export function orderView(db, order) {
  const history = db.history
    .filter(h => h.orderId === order.id)
    .sort((a, b) => new Date(a.at) - new Date(b.at))
    .map(h => ({ status: h.status, label: STATUS_LABELS[h.status] || h.status, at: h.at, by: h.by, note: h.note || '' }))
  const etaAt = order.status === 'DELIVERED' || order.status === 'CANCELLED'
    ? null
    : new Date(new Date(order.placedAt).getTime() + order.etaMinutes * 60000).toISOString()
  return {
    id: order.id,
    code: order.code,
    status: order.status,
    statusLabel: STATUS_LABELS[order.status] || order.status,
    userId: order.userId,
    customer: order.customer,
    address: order.address,
    items: order.items,
    subtotal: order.subtotal,
    deliveryFee: order.deliveryFee,
    total: order.total,
    placedAt: order.placedAt,
    etaMinutes: order.etaMinutes,
    etaAt,
    cancelledAt: order.cancelledAt || null,
    cancelReason: order.cancelReason || '',
    history,
    trackingMode: 'demo', // honest label: simulated timeline, no GPS integration
  }
}

r.post('/', requireUser, (req, res) => {
  const db = getDb()
  const user = db.users.find(u => u.id === req.user.id)
  if (!user) return res.status(401).json({ error: 'Session no longer valid.' })

  const name = str(req.body?.name) || user.name
  const phone = str(req.body?.phone) || user.phone || str(req.body?.address?.phone)
  const line1 = str(req.body?.address?.line1)
  const city = str(req.body?.address?.city)
  const pincode = str(req.body?.address?.pincode)

  if (name.length < 2) return res.status(400).json({ error: 'Name for delivery is required.' })
  if (!validPhone(phone)) return res.status(400).json({ error: 'Enter a valid phone number.' })
  if (line1.length < 5) return res.status(400).json({ error: 'Delivery address must be at least 5 characters.' })
  if (!city) return res.status(400).json({ error: 'City is required.' })
  if (!validPincode(pincode)) return res.status(400).json({ error: 'Enter a valid pincode.' })

  const cart = db.carts[user.id] || []
  if (!cart.length) return res.status(400).json({ error: 'Your cart is empty.' })

  const items = []
  for (const it of cart) {
    const f = db.foods.find(x => x.id === it.foodId)
    if (!f) continue
    if (f.available === false) return res.status(409).json({ error: `${f.name} is currently unavailable. Please remove it from your cart.` })
    const addOnTotal = it.customization?.addOnTotal ?? 0
    const unitPrice = f.price + addOnTotal
    items.push({
      foodId: f.id,
      name: f.name,
      price: f.price,
      qty: it.qty,
      lineTotal: unitPrice * it.qty,
      image: f.image,
      veg: f.veg,
      addOnTotal,
      customization: it.customization || null,
    })
  }
  if (!items.length) return res.status(400).json({ error: 'Your cart is empty.' })

  const subtotal = items.reduce((s, i) => s + i.lineTotal, 0)
  const deliveryFee = subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE
  db.seq += 1
  const order = {
    id: uid('ord'),
    code: `DC-${db.seq}`,
    userId: user.id,
    customer: { id: user.id, name, email: user.email, phone },
    address: { label: str(req.body?.address?.label) || 'Delivery', line1, city, pincode },
    items,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    status: 'PLACED',
    etaMinutes: STATUSES.length * STEP_MINUTES,
    placedAt: new Date().toISOString(),
    cancelledAt: null,
    cancelReason: '',
  }
  db.orders.push(order)
  db.history.push({ orderId: order.id, status: 'PLACED', at: order.placedAt, by: 'customer', note: 'Order placed by customer.' })
  db.carts[user.id] = []
  saveDb()
  res.status(201).json({ order: orderView(db, order) })
})

r.get('/', requireUser, (req, res) => {
  const db = getDb()
  const active = db.orders.filter(o => o.userId === req.user.id)
  res.json({
    orders: active.map(o => orderView(db, o)).sort((a, b) => new Date(b.placedAt) - new Date(a.placedAt)),
  })
})

r.get('/:id', requireUser, (req, res) => {
  const db = getDb()
  const order = db.orders.find(o => o.id === req.params.id || o.code === req.params.id)
  if (!order) return res.status(404).json({ error: 'Order not found.' })
  if (order.userId !== req.user.id) return res.status(403).json({ error: 'You can only view your own orders.' })
  res.json({ order: orderView(db, order) })
})

r.post('/:id/cancel', requireUser, (req, res) => {
  const db = getDb()
  const order = db.orders.find(o => (o.id === req.params.id || o.code === req.params.id) && o.userId === req.user.id)
  if (!order) return res.status(404).json({ error: 'Order not found.' })
  if (order.status === 'CANCELLED') return res.status(409).json({ error: 'Order is already cancelled.' })
  if (order.status === 'DELIVERED' || order.status === 'OUT_FOR_DELIVERY') {
    return res.status(409).json({ error: 'Order can no longer be cancelled at this stage.' })
  }
  order.status = 'CANCELLED'
  order.cancelledAt = new Date().toISOString()
  order.cancelReason = 'Cancelled by customer.'
  db.history.push({ orderId: order.id, status: 'CANCELLED', at: order.cancelledAt, by: 'customer', note: 'Cancelled by customer.' })
  saveDb()
  res.json({ order: orderView(db, order) })
})

export default r
