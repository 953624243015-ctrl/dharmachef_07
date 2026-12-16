import React, { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Check, X, ArrowRight, Users, ReceiptText, Utensils,
  IndianRupee, RefreshCw, LogOut, Star, Trash2, Download,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import {
  apiAdminOrders, apiAdminOrderAction, apiAdminStats,
  apiAdminCustomers, apiAdminReviews, apiAdminDeleteReview,
} from '../services/api'
import { ApiError } from '../services/api'
import type { AdminCustomer, AdminStats, DeliveryOrder, DeliveryOrderStatus, Review } from '../types'
import { StarSummary } from '../components/ui/StarRating'
import { CustomizationSummary } from '../components/ui/CustomizationPanel'
import { generateOrderPDF } from '../services/pdfService'
import clsx from 'clsx'

const NEXT_LABEL: Record<string, string> = {
  CONFIRMED: 'Mark Preparing',
  PREPARING: 'Mark Ready for Pickup',
  READY: 'Mark Out for Delivery',
  OUT_FOR_DELIVERY: 'Mark Delivered',
}

const STATUS_TABS = ['active', 'all', 'completed', 'cancelled']

type DashTab = 'orders' | 'stats' | 'customers' | 'reviews'

export default function AdminDashboard() {
  const { adminLogout } = useApp()
  const [tab, setTab] = useState<DashTab>('orders')
  const [statusFilter, setStatusFilter] = useState('active')
  const [orders, setOrders] = useState<DeliveryOrder[]>([])
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [customers, setCustomers] = useState<AdminCustomer[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [expanded, setExpanded] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const reloadOrders = useCallback(async () => {
    setError('')
    try {
      setOrders(await apiAdminOrders(statusFilter))
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not load orders.')
    }
  }, [statusFilter])

  const reloadAll = useCallback(async () => {
    try {
      const [s, c, rv] = await Promise.all([
        apiAdminStats(),
        apiAdminCustomers(),
        apiAdminReviews(),
      ])
      setStats(s)
      setCustomers(c)
      setReviews(rv)
    } catch { /* surfaced via orders error path */ }
  }, [])

  useEffect(() => { void reloadOrders() }, [reloadOrders])
  useEffect(() => { void reloadAll() }, [reloadAll])

  const act = async (
    order: DeliveryOrder,
    action: 'accept' | 'reject' | 'status',
    extra: { status?: DeliveryOrderStatus; reason?: string } = {},
  ) => {
    setBusy(true)
    setError('')
    try {
      await apiAdminOrderAction(order.id, action, extra)
      await reloadOrders()
      await reloadAll()
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Action failed.')
    } finally {
      setBusy(false)
    }
  }

  const deleteReview = async (id: string) => {
    if (!window.confirm('Delete this review? This cannot be undone.')) return
    setBusy(true)
    try {
      await apiAdminDeleteReview(id)
      setReviews(prev => prev.filter(rv => rv.id !== id))
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not delete review.')
    } finally {
      setBusy(false)
    }
  }

  const TABS: { id: DashTab; label: string; icon: React.ReactNode }[] = [
    { id: 'orders', label: 'Orders', icon: <ReceiptText size={15} /> },
    { id: 'stats', label: 'Statistics', icon: <IndianRupee size={15} /> },
    { id: 'customers', label: 'Customers', icon: <Users size={15} /> },
    { id: 'reviews', label: 'Reviews', icon: <Star size={15} /> },
  ]

  return (
    <div className="min-h-screen bg-brand-cream">
      {/* Admin header */}
      <header className="bg-brand-brown text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-display font-bold">Dharma Kitchen — Admin Dashboard</h1>
            <p className="text-orange-200 text-sm">Demo mode: embedded JSON database</p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/admin/foods"
              className="bg-white/10 border border-white/30 px-4 py-2 rounded-xl text-sm font-medium hover:bg-white/20 transition-colors flex items-center gap-2"
            >
              <Utensils size={15} /> Manage Menu
            </Link>
            <button
              onClick={adminLogout}
              className="bg-white/10 border border-white/30 px-4 py-2 rounded-xl text-sm font-medium hover:bg-white/20 flex items-center gap-2"
            >
              <LogOut size={15} /> Sign out
            </button>
          </div>
        </div>

        {/* Tab bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex gap-1 pb-0 overflow-x-auto scrollbar-hide">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={clsx(
                'flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-t-xl text-sm font-semibold transition-colors',
                tab === t.id ? 'bg-brand-cream text-brand-brown' : 'text-orange-200 hover:text-white',
              )}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {error && (
          <p className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-2 text-sm mb-4">{error}</p>
        )}

        {/* ── ORDERS TAB ────────────────────────────────────────────────── */}
        {tab === 'orders' && (
          <>
            <div className="flex items-center gap-2 mb-5 flex-wrap">
              {STATUS_TABS.map(s => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={clsx(
                    'px-4 py-2 rounded-xl text-sm font-medium border transition-all capitalize',
                    statusFilter === s
                      ? 'bg-brand-orange text-white border-brand-orange'
                      : 'bg-white text-brand-brown border-orange-200 hover:border-brand-orange',
                  )}
                >
                  {s}
                </button>
              ))}
              <button
                onClick={() => { void reloadOrders(); void reloadAll() }}
                className="ml-auto btn-secondary text-sm py-2 px-4 flex items-center gap-1.5"
              >
                <RefreshCw size={14} /> Refresh
              </button>
            </div>

            {orders.length === 0 && (
              <div className="card p-10 text-center">
                <div className="text-4xl mb-2">🧾</div>
                <p className="text-brand-brown-light text-sm">No orders in this view yet.</p>
              </div>
            )}

            <div className="space-y-3">
              {orders.map(o => {
                const isOpen = expanded === o.id
                return (
                  <div key={o.id} className="card overflow-hidden">
                    <button
                      onClick={() => setExpanded(isOpen ? null : o.id)}
                      className="w-full flex items-center gap-4 p-4 text-left hover:bg-orange-50 transition-colors"
                    >
                      <div className="w-11 h-11 bg-brand-orange/10 rounded-xl flex items-center justify-center text-sm font-bold text-brand-orange flex-shrink-0">
                        {o.code.replace('DC-', '')}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-brand-brown text-sm">{o.code}</span>
                          <span className={clsx(
                            'text-[11px] px-2 py-0.5 rounded-full font-semibold',
                            o.status === 'CANCELLED' ? 'bg-red-100 text-red-700'
                              : o.status === 'DELIVERED' ? 'bg-green-100 text-green-700'
                              : 'bg-orange-100 text-brand-orange',
                          )}>
                            {o.statusLabel}
                          </span>
                        </div>
                        <p className="text-xs text-brand-brown-light truncate mt-0.5">
                          {o.customer.name} · {o.customer.phone} · {o.items.reduce((s, i) => s + i.qty, 0)} items · ₹{o.total}
                        </p>
                        <p className="text-xs text-brand-brown-light">
                          {new Date(o.placedAt).toLocaleString()}
                        </p>
                      </div>
                      <span className="text-xs text-brand-orange flex-shrink-0">{isOpen ? 'Hide ▲' : 'Details ▼'}</span>
                    </button>

                    {isOpen && (
                      <div className="border-t border-orange-100 px-4 py-4 grid lg:grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs uppercase tracking-wider text-brand-brown-light mb-1">Customer</p>
                          <p className="text-sm text-brand-brown font-semibold">{o.customer.name}</p>
                          <p className="text-xs text-brand-brown-light">{o.customer.email} · {o.customer.phone}</p>
                          <p className="text-xs text-brand-brown-light mt-1">📍 {o.address.line1}, {o.address.city} — {o.address.pincode}</p>
                          <p className="text-xs text-brand-brown-light mt-1">Placed: {new Date(o.placedAt).toLocaleString()}</p>

                          {o.history.length > 0 && (
                            <div className="mt-3">
                              <p className="text-xs uppercase tracking-wider text-brand-brown-light mb-1">Status history</p>
                              <ul className="text-xs text-brand-brown-light space-y-0.5">
                                {o.history.map((h, i) => (
                                  <li key={i}>• {h.label} — {new Date(h.at).toLocaleTimeString()} ({h.by})</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>

                        <div>
                          <p className="text-xs uppercase tracking-wider text-brand-brown-light mb-1">Items</p>
                          <ul className="text-sm text-brand-brown space-y-2 mb-3">
                            {o.items.map((i, idx) => (
                              <li key={`${i.foodId}-${idx}`}>
                                <div className="flex justify-between">
                                  <span>{i.qty} × {i.name}</span>
                                  <span>₹{i.lineTotal}</span>
                                </div>
                                <CustomizationSummary customization={i.customization} />
                              </li>
                            ))}
                          </ul>
                          <p className="text-xs text-brand-brown-light mb-2">
                            Subtotal ₹{o.subtotal} · Delivery ₹{o.deliveryFee} · <strong className="text-brand-orange">Total ₹{o.total}</strong>
                          </p>
                          <button
                            onClick={() => generateOrderPDF(o)}
                            className="flex items-center gap-1.5 mb-3 text-xs text-brand-orange border border-brand-orange px-3 py-1.5 rounded-lg hover:bg-orange-50 transition-colors"
                          >
                            <Download size={12} /> Download Invoice PDF
                          </button>

                          {/* Accept / reject */}
                          {o.status === 'PLACED' && (
                            <div className="flex gap-2 flex-wrap">
                              <button
                                onClick={() => act(o, 'accept')}
                                disabled={busy}
                                className="btn-primary text-xs py-2 px-3"
                              >
                                <Check size={13} /> Accept
                              </button>
                              <button
                                onClick={() => act(o, 'reject')}
                                disabled={busy}
                                className="flex items-center gap-1 px-3 py-2 border-2 border-red-200 text-red-600 rounded-xl text-xs font-semibold hover:bg-red-50 disabled:opacity-50"
                              >
                                <X size={13} /> Reject
                              </button>
                            </div>
                          )}

                          {/* Step-advance */}
                          {!['PLACED', 'DELIVERED', 'CANCELLED'].includes(o.status) && (
                            <button
                              onClick={() => act(o, 'status', { status: nextStatus(o.status) })}
                              disabled={busy}
                              className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5"
                            >
                              {NEXT_LABEL[o.status] ?? 'Advance'} <ArrowRight size={13} />
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </>
        )}

        {/* ── STATS TAB ─────────────────────────────────────────────────── */}
        {tab === 'stats' && (
          stats ? (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {[
                  { label: 'Total orders', value: stats.totalOrders, icon: <ReceiptText size={18} /> },
                  { label: 'Active orders', value: stats.activeOrders, icon: <RefreshCw size={18} /> },
                  { label: 'Completed', value: stats.completedOrders, icon: <Check size={18} /> },
                  { label: 'Cancelled', value: stats.cancelledOrders, icon: <X size={18} /> },
                ].map(s => (
                  <div key={s.label} className="card p-5 text-center">
                    <div className="text-brand-orange flex justify-center mb-1">{s.icon}</div>
                    <div className="text-2xl font-bold text-brand-brown">{s.value}</div>
                    <div className="text-xs text-brand-brown-light">{s.label}</div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
                <div className="card p-5 text-center">
                  <IndianRupee size={20} className="text-brand-orange mx-auto mb-1" />
                  <div className="text-2xl font-bold text-brand-orange">₹{stats.revenue}</div>
                  <div className="text-xs text-brand-brown-light">Revenue (excl. cancelled)</div>
                </div>
                <div className="card p-5 text-center">
                  <Users size={20} className="text-brand-orange mx-auto mb-1" />
                  <div className="text-2xl font-bold text-brand-brown">{stats.customers}</div>
                  <div className="text-xs text-brand-brown-light">Registered customers</div>
                </div>
                <div className="card p-5 text-center">
                  <Utensils size={20} className="text-brand-orange mx-auto mb-1" />
                  <div className="text-2xl font-bold text-brand-brown">{stats.foodItems}</div>
                  <div className="text-xs text-brand-brown-light">Menu items</div>
                </div>
              </div>

              {/* Ratings summary */}
              <div className="card p-5 mb-6">
                <h3 className="font-display font-bold text-brand-brown text-lg mb-4 flex items-center gap-2">
                  <Star size={16} className="text-brand-gold fill-brand-gold" /> Ratings Overview
                </h3>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                  <div className="bg-orange-50 rounded-xl p-4 text-center">
                    <div className="text-2xl font-bold text-brand-brown">{stats.reviewCount}</div>
                    <div className="text-xs text-brand-brown-light">Total reviews</div>
                  </div>
                  <div className="bg-orange-50 rounded-xl p-4 text-center">
                    {stats.averageRating != null ? (
                      <>
                        <div className="text-2xl font-bold text-brand-gold">{stats.averageRating.toFixed(1)}</div>
                        <div className="text-xs text-brand-brown-light">Platform average</div>
                      </>
                    ) : (
                      <div className="text-xs text-brand-brown-light mt-3">No ratings yet</div>
                    )}
                  </div>
                </div>

                {stats.topFoods && stats.topFoods.length > 0 && (
                  <>
                    <p className="text-sm font-semibold text-brand-brown mb-2">Top-rated dishes</p>
                    <div className="space-y-2">
                      {stats.topFoods.map(f => (
                        <div key={f.id} className="flex items-center justify-between text-sm">
                          <span className="text-brand-brown">{f.name}</span>
                          <span className="flex items-center gap-1.5">
                            <StarSummary average={f.avgRating} count={f.reviewCount} />
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </>
          ) : (
            <p className="text-center text-brand-brown-light text-sm">Loading statistics...</p>
          )
        )}

        {/* ── CUSTOMERS TAB ─────────────────────────────────────────────── */}
        {tab === 'customers' && (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-brand-brown-light border-b border-orange-100">
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Orders</th>
                  <th className="px-4 py-3">Spend</th>
                </tr>
              </thead>
              <tbody>
                {customers.map(c => (
                  <tr key={c.id} className="border-b border-orange-50">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-brand-brown">{c.name}</p>
                      <p className="text-xs text-brand-brown-light">since {new Date(c.createdAt).toLocaleDateString()}</p>
                    </td>
                    <td className="px-4 py-3 text-brand-brown-light">
                      <p>{c.email}</p>
                      <p>{c.phone || '—'}</p>
                    </td>
                    <td className="px-4 py-3 text-brand-brown">{c.orderCount}</td>
                    <td className="px-4 py-3 font-semibold text-brand-orange">₹{c.totalSpend}</td>
                  </tr>
                ))}
                {customers.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-brand-brown-light">
                      No registered customers yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* ── REVIEWS TAB ───────────────────────────────────────────────── */}
        {tab === 'reviews' && (
          <>
            <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
              <p className="text-sm text-brand-brown-light">
                <Star size={14} className="inline mr-1 text-brand-gold fill-brand-gold" />
                {reviews.length} review{reviews.length !== 1 ? 's' : ''} across all dishes
              </p>
              <button
                onClick={() => void apiAdminReviews().then(setReviews)}
                className="btn-secondary text-sm py-2 px-4 flex items-center gap-1.5"
              >
                <RefreshCw size={14} /> Refresh
              </button>
            </div>

            {reviews.length === 0 ? (
              <div className="card p-10 text-center">
                <div className="text-4xl mb-2">⭐</div>
                <p className="text-brand-brown-light text-sm">No reviews submitted yet.</p>
              </div>
            ) : (
              <div className="card overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase tracking-wider text-brand-brown-light border-b border-orange-100">
                      <th className="px-4 py-3">Dish</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Rating</th>
                      <th className="px-4 py-3">Review</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reviews.map(rv => (
                      <tr key={rv.id} className="border-b border-orange-50 align-top">
                        <td className="px-4 py-3">
                          <span className="font-semibold text-brand-brown">{rv.foodName || rv.foodId}</span>
                        </td>
                        <td className="px-4 py-3 text-brand-brown-light">{rv.userName}</td>
                        <td className="px-4 py-3">
                          <span className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map(i => (
                              <Star
                                key={i}
                                size={13}
                                className={i <= rv.rating ? 'text-brand-gold fill-brand-gold' : 'text-orange-200 fill-orange-100'}
                              />
                            ))}
                            <span className="ml-1 text-xs font-semibold text-brand-brown">{rv.rating}/5</span>
                          </span>
                        </td>
                        <td className="px-4 py-3 text-brand-brown max-w-xs">
                          <p className="line-clamp-2">{rv.text}</p>
                        </td>
                        <td className="px-4 py-3 text-brand-brown-light whitespace-nowrap">
                          {new Date(rv.createdAt).toLocaleDateString()}
                          {rv.updatedAt && <span className="text-[10px] ml-1">(edited)</span>}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => deleteReview(rv.id)}
                            disabled={busy}
                            title="Delete review"
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg disabled:opacity-40"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}

function nextStatus(current: string): DeliveryOrderStatus {
  const order: DeliveryOrderStatus[] = [
    'PLACED', 'CONFIRMED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY', 'DELIVERED',
  ]
  const i = order.indexOf(current as DeliveryOrderStatus)
  return order[Math.min(i + 1, order.length - 1)]
}
