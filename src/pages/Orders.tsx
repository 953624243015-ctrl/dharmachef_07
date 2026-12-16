import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ReceiptText, RotateCcw, Download } from 'lucide-react'
import { apiMyOrders, apiOrder, ApiError } from '../services/api'
import { generateOrderPDF } from '../services/pdfService'
import type { DeliveryOrder } from '../types'
import clsx from 'clsx'

export default function Orders() {
  const [orders, setOrders] = useState<DeliveryOrder[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const list = await apiMyOrders()
        if (!cancelled) setOrders(list)
      } catch (e) {
        if (!cancelled) setError(e instanceof ApiError ? e.message : 'Could not load your orders.')
      }
    })()
    return () => { cancelled = true }
  }, [])

  const active = (orders ?? []).filter(o => o.status !== 'CANCELLED')
  const cancelled = (orders ?? []).filter(o => o.status === 'CANCELLED')

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 bg-orange-100 text-brand-orange px-4 py-2 rounded-full text-sm font-medium mb-4">
          <ReceiptText size={16} /> My Orders
        </div>
        <h1 className="section-title">Order History & Tracking</h1>
        <p className="section-subtitle">Tap an order to open its live tracking timeline</p>
      </div>

      {error && (
        <div className="card p-8 text-center">
          <p className="text-red-500 mb-2">{error}</p>
          <button onClick={() => window.location.reload()} className="btn-secondary text-sm"><RotateCcw size={14} /> Retry</button>
        </div>
      )}

      {!error && orders === null && <p className="text-center text-brand-brown-light text-sm">Loading your orders...</p>}

      {!error && orders !== null && orders.length === 0 && (
        <div className="card p-12 text-center">
          <div className="text-6xl mb-3">🧾</div>
          <h3 className="font-display font-bold text-brand-brown mb-1">No orders yet</h3>
          <p className="text-brand-brown-light text-sm mb-5">Place your first order and track it here, step by step.</p>
          <Link to="/menu" className="btn-primary">Browse Menu</Link>
        </div>
      )}

      {[
        { title: 'Active & past deliveries', list: active },
        { title: 'Cancelled orders', list: cancelled },
      ].map(section => (
        section.list.length > 0 && (
          <div key={section.title} className="mb-8">
            <h2 className="font-display font-bold text-brand-brown text-xl mb-3">{section.title}</h2>
            <div className="space-y-3">
              {section.list.map(o => (
                <div key={o.id} className="card p-4 flex items-center gap-4 hover:border-brand-orange transition-colors">
                  <Link to={`/orders/${o.id}`} className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center text-xl flex-shrink-0">🍽</Link>
                  <div className="flex-1 min-w-0">
                    <Link to={`/orders/${o.id}`} className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-brand-brown text-sm">{o.code}</span>
                      <span className={clsx(
                        'text-[11px] px-2 py-0.5 rounded-full font-semibold',
                        o.status === 'CANCELLED' ? 'bg-red-100 text-red-700'
                          : o.status === 'DELIVERED' ? 'bg-green-100 text-green-700'
                          : 'bg-orange-100 text-brand-orange'
                      )}>
                        {o.statusLabel}
                      </span>
                    </Link>
                    <p className="text-xs text-brand-brown-light truncate mt-0.5">
                      {o.items.reduce((s, i) => s + i.qty, 0)} items · placed {new Date(o.placedAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0 flex flex-col items-end gap-1">
                    <div className="font-bold text-brand-orange">₹{o.total}</div>
                    <button
                      onClick={async (e) => {
                        e.preventDefault()
                        try {
                          const full = await apiOrder(o.id)
                          generateOrderPDF(full)
                        } catch { alert('Could not download invoice. Try again.') }
                      }}
                      title="Download Invoice"
                      className="flex items-center gap-1 text-[11px] text-brand-orange hover:underline"
                    >
                      <Download size={11} /> PDF
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      ))}
    </div>
  )
}
