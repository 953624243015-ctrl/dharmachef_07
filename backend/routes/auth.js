import { Router } from 'express'
import { getDb, saveDb, uid } from '../db.js'
import { hashPassword, verifyPassword, signToken, requireUser, str, validEmail, validPassword, validPhone } from '../auth.js'

const r = Router()

function publicUser(u) {
  return { id: u.id, name: u.name, email: u.email, phone: u.phone || '', createdAt: u.createdAt }
}

r.post('/register', async (req, res) => {
  const db = getDb()
  const name = str(req.body?.name)
  const email = str(req.body?.email).toLowerCase()
  const password = req.body?.password
  const phone = str(req.body?.phone)

  if (name.length < 2) return res.status(400).json({ error: 'Name must be at least 2 characters.' })
  if (!validEmail(email)) return res.status(400).json({ error: 'Enter a valid email address.' })
  if (!validPassword(password)) return res.status(400).json({ error: 'Password must be at least 6 characters.' })
  if (phone && !validPhone(phone)) return res.status(400).json({ error: 'Enter a valid phone number.' })
  if (db.users.some(u => u.email === email)) return res.status(409).json({ error: 'An account with this email already exists.' })

  const user = {
    id: uid('usr'),
    name, email, phone,
    passwordHash: await hashPassword(password),
    createdAt: new Date().toISOString(),
  }
  db.users.push(user)
  saveDb()
  res.status(201).json({ token: signToken({ sub: user.id, role: 'user' }), user: publicUser(user) })
})

r.post('/login', async (req, res) => {
  const db = getDb()
  const email = str(req.body?.email).toLowerCase()
  const password = req.body?.password
  const user = db.users.find(u => u.email === email)
  if (!user || !(await verifyPassword(password || '', user.passwordHash))) {
    return res.status(401).json({ error: 'Invalid email or password.' })
  }
  res.json({ token: signToken({ sub: user.id, role: 'user' }), user: publicUser(user) })
})

r.post('/admin/login', async (req, res) => {
  const db = getDb()
  const email = str(req.body?.email).toLowerCase()
  const password = req.body?.password
  const admin = db.admins.find(a => a.email === email)
  if (!admin || !(await verifyPassword(password || '', admin.passwordHash))) {
    return res.status(401).json({ error: 'Invalid admin credentials.' })
  }
  res.json({ token: signToken({ sub: admin.id, role: 'admin' }), admin: { id: admin.id, name: admin.name, email: admin.email } })
})

r.get('/me', requireUser, (req, res) => {
  const db = getDb()
  const user = db.users.find(u => u.id === req.user.id)
  if (!user) return res.status(401).json({ error: 'Session no longer valid.' })
  res.json({ user: publicUser(user) })
})

// Saved delivery addresses for the signed-in customer
r.get('/addresses', requireUser, (req, res) => {
  const db = getDb()
  res.json({ addresses: db.addresses.filter(a => a.userId === req.user.id) })
})

r.post('/addresses', requireUser, (req, res) => {
  const db = getDb()
  const label = str(req.body?.label) || 'Home'
  const line1 = str(req.body?.line1)
  const city = str(req.body?.city)
  const pincode = str(req.body?.pincode)
  const phone = str(req.body?.phone)
  if (line1.length < 5) return res.status(400).json({ error: 'Address must be at least 5 characters.' })
  if (!city) return res.status(400).json({ error: 'City is required.' })
  if (!/^[0-9]{4,10}$/.test(pincode)) return res.status(400).json({ error: 'Enter a valid pincode.' })
  if (!validPhone(phone)) return res.status(400).json({ error: 'Enter a valid phone number.' })
  const addr = { id: uid('adr'), userId: req.user.id, label, line1, city, pincode, phone }
  db.addresses.push(addr)
  saveDb()
  res.status(201).json({ address: addr })
})

export default r
