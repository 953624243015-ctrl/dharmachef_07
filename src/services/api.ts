/**
 * Typed REST client for the Dharma Chef delivery backend.
 * Base URL: VITE_API_BASE when set (cross-origin deployments), otherwise same
 * origin (/api) — served either by backend/server.js or the vite dev proxy.
 *
 * Only the session token lives in localStorage; ALL domain data comes from the
 * backend database.
 */
import type {
  Address, AdminCustomer, AdminStats, AdminUser, AuthUser, CartView, Category,
  DeliveryOrder, FoodItem, Review,
} from '../types'
import type { CustomizationChoice } from '../types/customization'

const BASE = (import.meta.env.VITE_API_BASE as string | undefined) || '/api'
const TOKEN_KEY = 'dc_token'
const ROLE_KEY = 'dc_role'

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

function authHeaders(): Record<string, string> {
  const token = localStorage.getItem(TOKEN_KEY)
  return token ? { Authorization: `Bearer ${token}` } : {}
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${BASE}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(),
        ...(init.headers || {}),
      },
    })
  } catch {
    throw new ApiError('Cannot reach the server. Is the backend running?', 0)
  }
  let body: unknown = null
  try { body = await res.json() } catch { /* empty body */ }
  if (!res.ok) {
    const msg = (body as { error?: string } | null)?.error || `Request failed (${res.status}).`
    throw new ApiError(msg, res.status)
  }
  return body as T
}

export function getToken(): string | null { return localStorage.getItem(TOKEN_KEY) }
export function getRole(): 'user' | 'admin' | null {
  const r = localStorage.getItem(ROLE_KEY)
  return r === 'admin' ? 'admin' : r === 'user' ? 'user' : null
}
function saveSession(token: string, role: 'user' | 'admin') {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(ROLE_KEY, role)
}
export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(ROLE_KEY)
}

// ─── Auth ────────────────────────────────────────────────────────────────────

export async function apiRegister(name: string, email: string, password: string, phone: string) {
  const data = await request<{ token: string; user: AuthUser }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password, phone }),
  })
  saveSession(data.token, 'user')
  return data.user
}

export async function apiLogin(email: string, password: string) {
  const data = await request<{ token: string; user: AuthUser }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  saveSession(data.token, 'user')
  return data.user
}

export async function apiAdminLogin(email: string, password: string) {
  const data = await request<{ token: string; admin: AdminUser }>('/auth/admin/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  saveSession(data.token, 'admin')
  return data.admin
}

export async function apiMe(): Promise<AuthUser> {
  const data = await request<{ user: AuthUser }>('/auth/me')
  return data.user
}

// ─── Catalog ─────────────────────────────────────────────────────────────────

export async function apiCategories(): Promise<Category[]> {
  const data = await request<{ categories: Category[] }>('/categories')
  return data.categories
}

export async function apiFoods(opts: { search?: string; category?: string; veg?: '1' | '0' } = {}): Promise<FoodItem[]> {
  const qs = new URLSearchParams()
  if (opts.search) qs.set('search', opts.search)
  if (opts.category && opts.category !== 'all') qs.set('category', opts.category)
  if (opts.veg) qs.set('veg', opts.veg)
  const suffix = qs.toString() ? `?${qs.toString()}` : ''
  const data = await request<{ foods: FoodItem[] }>(`/foods${suffix}`)
  return data.foods
}

export async function apiFood(id: string): Promise<{ food: FoodItem; category: Category | null; reviews: Review[] }> {
  return request<{ food: FoodItem; category: Category | null; reviews: Review[] }>(`/foods/${encodeURIComponent(id)}`)
}

// ─── Ratings & reviews (verified purchase enforced server-side) ──────────────

export async function apiSubmitReview(foodId: string, rating: number, text: string): Promise<{
  review: Review
  food: FoodItem
  reviews: Review[]
}> {
  const data = await request<{ review: Review; food: FoodItem; reviews: Review[] }>('/reviews', {
    method: 'POST',
    body: JSON.stringify({ foodId, rating, text }),
  })
  return data
}

// ─── Cart ────────────────────────────────────────────────────────────────────

export async function apiGetCart(): Promise<CartView> {
  const data = await request<{ cart: CartView }>('/cart')
  return data.cart
}

export async function apiSaveCart(items: {
  foodId: string
  qty: number
  customization?: CustomizationChoice | null
  custKey?: string
}[]): Promise<CartView> {
  const data = await request<{ cart: CartView }>('/cart', {
    method: 'PUT',
    body: JSON.stringify({ items }),
  })
  return data.cart
}

// ─── Orders / tracking ────────────────────────────────────────────────────────

export async function apiPlaceOrder(payload: {
  name: string
  phone: string
  address: { label: string; line1: string; city: string; pincode: string }
}): Promise<DeliveryOrder> {
  const data = await request<{ order: DeliveryOrder }>('/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  return data.order
}

export async function apiMyOrders(): Promise<DeliveryOrder[]> {
  const data = await request<{ orders: DeliveryOrder[] }>('/orders')
  return data.orders
}

export async function apiOrder(id: string): Promise<DeliveryOrder> {
  const data = await request<{ order: DeliveryOrder }>(`/orders/${encodeURIComponent(id)}`)
  return data.order
}

export async function apiCancelOrder(id: string): Promise<DeliveryOrder> {
  const data = await request<{ order: DeliveryOrder }>(`/orders/${encodeURIComponent(id)}/cancel`, {
    method: 'POST',
  })
  return data.order
}

// ─── Addresses ───────────────────────────────────────────────────────────────

export async function apiAddresses(): Promise<Address[]> {
  const data = await request<{ addresses: Address[] }>('/auth/addresses')
  return data.addresses
}

export async function apiAddAddress(payload: { label: string; line1: string; city: string; pincode: string; phone: string }): Promise<Address> {
  const data = await request<{ address: Address }>('/auth/addresses', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  return data.address
}

// ─── Admin ───────────────────────────────────────────────────────────────────

export async function apiAdminOrders(status: string): Promise<DeliveryOrder[]> {
  const data = await request<{ orders: DeliveryOrder[] }>(`/admin/orders?status=${encodeURIComponent(status)}`)
  return data.orders
}

export async function apiAdminOrderAction(
  id: string,
  action: 'accept' | 'reject' | 'status',
  extra: { status?: string; reason?: string; note?: string } = {},
): Promise<DeliveryOrder> {
  const data = await request<{ order: DeliveryOrder }>(`/admin/orders/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ action, ...extra }),
  })
  return data.order
}

export async function apiAdminFoods(): Promise<FoodItem[]> {
  const data = await request<{ foods: FoodItem[] }>('/admin/foods')
  return data.foods
}

export async function apiAdminCreateFood(payload: Partial<FoodItem>): Promise<FoodItem> {
  const data = await request<{ food: FoodItem }>('/admin/foods', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  return data.food
}

export async function apiAdminUpdateFood(id: string, payload: Partial<FoodItem>): Promise<FoodItem> {
  const data = await request<{ food: FoodItem }>(`/admin/foods/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
  return data.food
}

export async function apiAdminDeleteFood(id: string): Promise<void> {
  await request<{ deleted: string }>(`/admin/foods/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export async function apiAdminStats(): Promise<AdminStats> {
  const data = await request<{ stats: AdminStats }>('/admin/stats')
  return data.stats
}

export async function apiAdminCustomers(): Promise<AdminCustomer[]> {
  const data = await request<{ customers: AdminCustomer[] }>('/admin/customers')
  return data.customers
}

export async function apiAdminReviews(foodId?: string): Promise<Review[]> {
  const suffix = foodId ? `?foodId=${encodeURIComponent(foodId)}` : ''
  const data = await request<{ reviews: Review[] }>(`/admin/reviews${suffix}`)
  return data.reviews
}

export async function apiAdminDeleteReview(id: string): Promise<void> {
  await request<{ deleted: string }>(`/admin/reviews/${encodeURIComponent(id)}`, { method: 'DELETE' })
}
