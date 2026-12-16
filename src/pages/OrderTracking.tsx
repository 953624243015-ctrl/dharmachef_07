import React, { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, XCircle, RefreshCw, Download } from 'lucide-react'
import { apiCancelOrder, apiOrder } from '../services/api'
import { ApiError } from '../services/api'
import OrderTimeline from '../components/ui/OrderTimeline'
import { CustomizationSummary } from '../components/ui/CustomizationPanel'
import type { DeliveryOrder } from '../types'
import { generateOrderPDF } from '../services/pdfService'

export default function OrderTracking() {
  const { id } = useParams<{ id: string }>()
  const location = useLocation() as { state?: { placed?: boolean } }
  const navigate = useNavigate()

  const [order, setOrder] = useState<DeliveryOrder | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const reload = useCallback(async () => {
    if (!id) return
    try {
      const o = await apiOrder(id)
      setOrder(o)
      setError('')
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not load this order.')
    }
  }, [id])

  useEffect(() => { void reload() }, [reload])

  // Poll for restaurant-side status updates so the timeline stays current.
  useEffect(() => {
    const t = setInterval(() => { void reload() }, 5000)
    return () => clearInterval(t)
  }, [reload])

  const cancelOrder = async () => {
    if (!order) return
    setBusy(true)
    try {
      setOrder(await apiCancelOrder(order.id))
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not cancel this order.')
    } finally {
      setBusy(false)
    }
  }

  const cancellable = order && ['PLACED', 'CONFIRMED', 'PREPARING', 'READY'].includes(order.status)

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <button onClick={() => navigate('/orders')} className="flex items-center gap-2 text-brand-brown-light hover:text-brand-orange text-sm font-medium mb-6">
        <ArrowLeft size={16} /> All orders
      </button>

      {location.state?.placed && order && (
        <div className="bg-green-50 border border-green-200 text-green-700 rounded-2xl px-4 py-3 mb-6 text-sm font-medium">
          ✓ Order placed successfully! Your order ID is <strong>{order.code}</strong>. Track its progress below.
        </div>
      )}

      {error && (
        <div className="card p-8 text-center">
          <div className="text-5xl mb-3">⚠️</div>
          <p className="text-red-500 mb-4">{error}</p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => void reload()} className="btn-secondary text-sm"><RefreshCw size={14} /> Retry</button>
            <Link to="/orders" className="btn-primary text-sm">My Orders</Link>
          </div>
        </div>
      )}

      {!error && !order && <p className="text-center text-brand-brown-light text-sm">Loading order...</p>}

      {order && (
        <div className="space-y-6">
          {/* Order header */}
          <div className="card p-5">
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div>
                <p className="text-xs uppercase tracking-wider text-brand-brown-light">Order ID</p>
                <h1 className="text-2xl font-display font-bold text-brand-brown">{order.code}</h1>
                <p className="text-xs text-brand-brown-light mt-1">
                  Placed {new Date(order.placedAt).toLocaleString()} · delivering to {order.address.label}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs uppercase tracking-wider text-brand-brown-light">Total paid</p>
                <p className="text-2xl font-bold text-brand-orange">₹{order.total}</p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 mt-4 text-sm">
              <div className="bg-orange-50 rounded-xl p-3">
                <p className="font-semibold text-brand-brown mb-1">Deliver to</p>
                <p className="text-brand-brown-light">{order.customer.name} · {order.customer.phone}</p>
                <p className="text-brand-brown-light">{order.address.line1}, {order.address.city} — {order.address.pincode}</p>
              </div>
              <div className="bg-orange-50 rounded-xl p-3">
                <p className="font-semibold text-brand-brown mb-1">Bill</p>
                <p className="text-brand-brown-light">Subtotal ₹{order.subtotal} · Delivery ₹{order.deliveryFee}</p>
                <p className="text-brand-brown-light">{order.items.length} dishes · demo cash-on-delivery</p>
              </div>
            </div>
          </div>

          {/* Items */}
          <div className="card p-5">
            <h3 className="font-display font-bold text-brand-brown text-lg mb-3">Order Items</h3>
            <div className="space-y-3">
              {order.items.map((i, idx) => (
                <div key={`${i.foodId}-${idx}`} className="flex items-start justify-between text-sm border-b border-orange-50 pb-3 last:border-0 last:pb-0">
                  <div className="flex-1 min-w-0 mr-4">
                    <Link to={`/food/${i.foodId}`} className="text-brand-brown hover:text-brand-orange font-medium">
                      {i.qty} × {i.name}
                    </Link>
                    <p className="text-xs text-brand-brown-light">
                      ₹{i.price} base{i.addOnTotal ? ` + ₹${i.addOnTotal} extras` : ''}
                    </p>
                    <CustomizationSummary customization={i.customization} />
                  </div>
                  <span className="font-semibold text-brand-brown flex-shrink-0">₹{i.lineTotal}</span>
                </div>
              ))}
            </div>

            {/* PDF download */}
            <button
              onClick={() => generateOrderPDF(order)}
              className="mt-4 w-full flex items-center justify-center gap-2 py-2.5 border-2 border-brand-orange text-brand-orange rounded-xl font-semibold text-sm hover:bg-orange-50 transition-colors"
            >
              <Download size={15} /> Download Invoice PDF
            </button>
          </div>

          {/* Timeline */}
          <OrderTimeline order={order} />

          {cancellable && (
            <button
              onClick={cancelOrder}
              disabled={busy}
              className="w-full flex items-center justify-center gap-2 py-3 border-2 border-red-200 text-red-600 rounded-xl font-semibold text-sm hover:bg-red-50 transition-colors disabled:opacity-50"
            >
              <XCircle size={16} /> {busy ? 'Cancelling...' : 'Cancel this order'}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
