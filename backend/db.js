/**
 * Dharma Chef Delivery — Embedded JSON database (DEMO MODE persistence).
 *
 * Status disclosure: no external SQL database is configured in this environment,
 * so this module implements a server-side embedded database with real
 * relationships (users/admins/foods/categories/carts/orders/history) persisted
 * atomically to backend/data/db.json. All application data (accounts, orders,
 * tracking history) lives ONLY here — the browser never stores domain data.
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import bcrypt from 'bcryptjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(__dirname, 'data')
const DB_FILE = path.join(DATA_DIR, 'db.json')

const IMG = {
  curry: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800&q=80',
  dal: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&q=80',
  chicken: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=800&q=80',
  dosa: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=800&q=80',
  paneer: 'https://images.unsplash.com/photo-1631453814908-86000b1717d0?w=800&q=80',
}

function uid(prefix) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
}

function seedCategories() {
  return [
    { id: 'south-indian', name: 'South Indian', emoji: '🍛', image: IMG.dosa },
    { id: 'north-indian', name: 'North Indian', emoji: '🫓', image: IMG.dal },
    { id: 'chinese', name: 'Chinese', emoji: '🥡', image: IMG.paneer },
    { id: 'fast-food', name: 'Fast Food', emoji: '🍔', image: IMG.curry },
    { id: 'biriyani', name: 'Biriyani', emoji: '🍚', image: IMG.chicken },
    { id: 'desserts', name: 'Desserts', emoji: '🍨', image: IMG.dal },
    { id: 'beverages', name: 'Beverages', emoji: '🥤', image: IMG.dosa },
  ]
}

function seedFoods() {
  const mk = (id, name, description, price, category, image, veg, prepTime, tags) =>
    ({ id, name, description, price, category, restaurant: 'Dharma Kitchen', image, veg, available: true, prepTime, tags })
  return [
    mk('f-idli', 'Idli (2 pcs) with Sambar', 'Steamed rice cakes served with hot sambar and coconut chutney.', 59, 'south-indian', IMG.dosa, true, 15, ['breakfast', 'steamed']),
    mk('f-dosa', 'Masala Dosa', 'Crispy golden crepe with spiced potato filling, sambar and two chutneys.', 119, 'south-indian', IMG.dosa, true, 20, ['popular']),
    mk('f-pongal', 'Ven Pongal', 'Ghee-rich pepper rice with cashews, served with coconut chutney.', 99, 'south-indian', IMG.dal, true, 18, ['comfort']),
    mk('f-eggmasala', 'Egg Tomato Masala', 'Spicy South Indian egg curry with tomatoes and curry leaves, served with rice.', 149, 'south-indian', IMG.curry, false, 30, ['protein']),
    mk('f-dal', 'Dal Tadka', 'Yellow lentils tempered with ghee, cumin and garlic.', 139, 'north-indian', IMG.dal, true, 25, ['protein']),
    mk('f-paneer-butter', 'Paneer Butter Masala', 'Cottage cheese cubes in a creamy tomato-cashew gravy.', 219, 'north-indian', IMG.paneer, true, 28, ['bestseller']),
    mk('f-chettinad', 'Chicken Chettinad', 'Fiery Tamil Nadu chicken curry with roasted coconut-spice masala.', 269, 'north-indian', IMG.chicken, false, 40, ['spicy']),
    mk('f-roti', 'Butter Roti (2 pcs)', 'Soft whole-wheat flatbreads finished with butter.', 49, 'north-indian', IMG.dal, true, 10, ['sides']),
    mk('f-noodles', 'Veg Hakka Noodles', 'Wok-tossed noodles with crunchy vegetables and soy.', 149, 'chinese', IMG.paneer, true, 20, ['wok']),
    mk('f-gobi', 'Gobi Manchurian (Dry)', 'Crispy cauliflower tossed in tangy Indo-Chinese sauce.', 159, 'chinese', IMG.curry, true, 22, ['starter']),
    mk('f-friedrice', 'Chicken Fried Rice', 'Wok-fried rice with shredded chicken and spring onion.', 179, 'chinese', IMG.chicken, false, 20, []),
    mk('f-momos', 'Steamed Veg Momos (6 pcs)', 'Delicate dumplings with Schezwan chutney.', 129, 'fast-food', IMG.dosa, true, 18, ['steamed']),
    mk('f-burger', 'Crispy Veg Burger', 'Golden-fried patty, cheese, lettuce and house sauce.', 109, 'fast-food', IMG.curry, true, 12, []),
    mk('f-fries', 'Peri Peri Fries', 'Crispy fries dusted with peri peri masala.', 89, 'fast-food', IMG.curry, true, 10, []),
    mk('f-sandwich', 'Grilled Paneer Sandwich', 'Grilled sandwich loaded with paneer and mint chutney.', 139, 'fast-food', IMG.paneer, true, 14, []),
    mk('f-biryani-veg', 'Hyderabadi Veg Biriyani', 'Layered basmati dum-cooked with vegetables and saffron, raita included.', 199, 'biriyani', IMG.dal, true, 35, ['bestseller']),
    mk('f-biryani-chicken', 'Chicken Dum Biriyani', 'Slow-cooked long-grain biriyani with marinated chicken, served with raita.', 259, 'biriyani', IMG.chicken, false, 40, ['bestseller']),
    mk('f-biryani-mutton', 'Mutton Biriyani', 'Rich mutton biriyani slow-cooked in sealed handi.', 329, 'biriyani', IMG.chicken, false, 45, ['premium']),
    mk('f-gulab', 'Gulab Jamun (2 pcs)', 'Warm milk-solid dumplings soaked in cardamom syrup.', 79, 'desserts', IMG.dal, true, 5, ['sweet']),
    mk('f-payasam', 'Semiya Payasam', 'Vermicelli kheer with milk, cardamom, cashews and raisins.', 89, 'desserts', IMG.dal, true, 8, ['sweet']),
    mk('f-icecream', 'Kulfi Falooda', 'Traditional kulfi with falooda sev, rose syrup and nuts.', 119, 'desserts', IMG.paneer, true, 5, []),
    mk('f-filtercoffee', 'Madras Filter Coffee', 'Strong decoction blended with frothy boiled milk.', 49, 'beverages', IMG.dosa, true, 7, ['signature']),
    mk('f-lassi', 'Sweet Lassi', 'Chilled yogurt drink topped with malai.', 69, 'beverages', IMG.dal, true, 5, []),
    mk('f-lemon-soda', 'Masala Lemon Soda', 'Fizzy lemon with roasted cumin and mint.', 59, 'beverages', IMG.curry, true, 4, []),
  ]
}

async function seedAdmin(db) {
  const email = (process.env.DHARMA_ADMIN_EMAIL || 'admin@dharmachef.test').toLowerCase()
  const password = process.env.DHARMA_ADMIN_PASSWORD || 'Admin@123'
  db.admins.push({
    id: uid('adm'),
    name: 'Dharma Admin',
    email,
    passwordHash: await bcrypt.hash(password, 10),
    createdAt: new Date().toISOString(),
    seeded: true,
  })
}

function emptyDb() {
  return {
    meta: { version: 1, createdAt: new Date().toISOString(), mode: 'demo-json-embedded' },
    users: [],
    admins: [],
    categories: seedCategories(),
    foods: seedFoods(),
    carts: {},          // userId -> [{ foodId, qty }]
    addresses: [],      // { id, userId, label, line1, city, pincode, phone }
    orders: [],         // { id, code, userId, ... }
    history: [],        // { orderId, status, at, by, note }
    reviews: [],        // { id, foodId, userId, userName, rating, text, createdAt, updatedAt }
    seq: 1000,
  }
}

let db = null

export function loadDb() {
  if (db) return db
  fs.mkdirSync(DATA_DIR, { recursive: true })
  if (fs.existsSync(DB_FILE)) {
    try {
      db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'))
      // forward-compatible migrations for databases created before a feature shipped
      if (!Array.isArray(db.reviews)) db.reviews = []
      return db
    } catch {
      // corrupted file: keep as .corrupt and reseed
      fs.copyFileSync(DB_FILE, DB_FILE + '.corrupt')
    }
  }
  db = emptyDb()
  saveDb()
  return db
}

export function saveDb() {
  const tmp = DB_FILE + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2))
  fs.renameSync(tmp, DB_FILE)
}

export function getDb() { return loadDb() }

export async function ensureSeed() {
  const d = loadDb()
  const targetEmail = (process.env.DHARMA_ADMIN_EMAIL || 'admin@dharmachef.test').toLowerCase()
  const targetPassword = process.env.DHARMA_ADMIN_PASSWORD || 'Admin@123'

  if (d.admins.length === 0) {
    // No admin at all — create from env vars
    await seedAdmin(d)
    saveDb()
    console.log('[db] Admin seeded from environment variables.')
    return
  }

  // Find the seeded admin by email or by the seeded flag
  let existingAdmin = d.admins.find(a => a.email === targetEmail)
  if (!existingAdmin) {
    // Check by seeded flag (handles case where email changed)
    existingAdmin = d.admins.find(a => a.seeded === true)
  }

  if (!existingAdmin) {
    // No matching admin found — add one (keeps any manually-created admins)
    await seedAdmin(d)
    saveDb()
    console.log('[db] Admin seeded from environment variables (new entry).')
    return
  }

  // Always sync email + password from env vars on every startup.
  // This ensures a Render redeploy with new env vars immediately takes effect.
  const emailChanged = existingAdmin.email !== targetEmail
  const passwordOk = await bcrypt.compare(targetPassword, existingAdmin.passwordHash)

  if (emailChanged || !passwordOk) {
    existingAdmin.email = targetEmail
    existingAdmin.passwordHash = await bcrypt.hash(targetPassword, 10)
    existingAdmin.seeded = true
    saveDb()
    console.log('[db] Seeded admin credentials updated from environment variables.')
  }
}

export { uid, IMG }
