/**
 * Authentication utilities: bcrypt password hashing + HMAC-signed session tokens.
 * The signing secret comes from DHARMA_JWT_SECRET (env). If absent, a dev-only
 * fallback secret is used and a warning is printed — never ship that to prod.
 */
import crypto from 'crypto'
import bcrypt from 'bcryptjs'


const FALLBACK_SECRET = 'dharma-dev-only-secret-change-me'
export const SECRET = process.env.DHARMA_JWT_SECRET || FALLBACK_SECRET
if (!process.env.DHARMA_JWT_SECRET) {
  console.warn('[auth] DHARMA_JWT_SECRET not set — using INSECURE dev fallback secret.')
}

export async function hashPassword(plain) {
  return bcrypt.hash(plain, 10)
}

export async function verifyPassword(plain, hash) {
  try { return await bcrypt.compare(plain, hash) } catch { return false }
}

function b64url(buf) { return Buffer.from(buf).toString('base64url') }

export function signToken(payload, ttlSeconds = 7 * 24 * 3600) {
  const body = { ...payload, exp: Math.floor(Date.now() / 1000) + ttlSeconds }
  const data = b64url(JSON.stringify(body))
  const sig = crypto.createHmac('sha256', SECRET).update(data).digest('base64url')
  return `${data}.${sig}`
}

export function verifyToken(token) {
  if (typeof token !== 'string') return null
  const [data, sig] = token.split('.')
  if (!data || !sig) return null
  const expected = crypto.createHmac('sha256', SECRET).update(data).digest('base64url')
  if (expected.length !== sig.length) return null
  if (!crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) return null
  try {
    const body = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'))
    if (!body.exp || body.exp < Math.floor(Date.now() / 1000)) return null
    return body
  } catch { return null }
}

function extractToken(req) {
  const h = req.headers.authorization || ''
  if (h.startsWith('Bearer ')) return h.slice(7)
  return null
}

export function requireUser(req, res, next) {
  const claims = verifyToken(extractToken(req))
  if (!claims || claims.role !== 'user' || !claims.sub) {
    return res.status(401).json({ error: 'Authentication required.' })
  }
  req.user = { id: claims.sub }
  next()
}

export function requireAdmin(req, res, next) {
  const claims = verifyToken(extractToken(req))
  if (!claims || claims.role !== 'admin' || !claims.sub) {
    return res.status(401).json({ error: 'Admin authentication required.' })
  }
  req.admin = { id: claims.sub }
  next()
}

// ─── Input validation helpers ────────────────────────────────────────────────

export function str(v) { return typeof v === 'string' ? v.trim() : '' }

export function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) }
export function validPhone(v) { return /^[0-9+\-\s]{7,15}$/.test(v) }
export function validPincode(v) { return /^[0-9]{4,10}$/.test(v) }
export function validPassword(v) { return typeof v === 'string' && v.length >= 6 }
