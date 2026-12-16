import React from 'react'
import { Check, X, Clock, Truck, CookingPot, PackageCheck, ClipboardList, Utensils } from 'lucide-react'
import type { DeliveryOrder, DeliveryOrderStatus } from '../../types'
import clsx from 'clsx'

const PIPELINE: { status: DeliveryOrderStatus; label: string; icon: React.ReactNode }[] = [
  { status: 'PLACED', label: 'Order Placed', icon: <ClipboardList size={16} /> },
  { status: 'CONFIRMED', label: 'Order Confirmed', icon: <Check size={16} /> },
  { status: 'PREPARING', label: 'Food Preparing', icon: <CookingPot size={16} /> },
  { status: 'READY', label: 'Ready for Pickup', icon: <Utensils size={16} /> },
  { status: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', icon: <Truck size={16} /> },
  { status: 'DELIVERED', label: 'Delivered', icon: <PackageCheck size={16} /> },
]

function fmt(at: string | null | undefined) {
  if (!at) return ''
  const d = new Date(at)
  return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

export default function OrderTimeline({ order }: { order: DeliveryOrder }) {
  const cancelled = order.status === 'CANCELLED'
  const deliveredIdx = PIPELINE.findIndex(s => s.status === order.status)
  const stamps = new Map(order.history.map(h => [h.status as string, h]))

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h3 className="font-display font-bold text-brand-brown text-lg">Order Tracking</h3>
        <span className={clsx(
          'px-3 py-1 rounded-full text-xs font-bold',
          cancelled ? 'bg-red-100 text-red-700'
            : order.status === 'DELIVERED' ? 'bg-green-100 text-green-700'
            : 'bg-orange-100 text-brand-orange'
        )}>
          {order.statusLabel}
        </span>
      </div>

      <div className="flex items-start gap-3 bg-orange-50 rounded-2xl p-4 mb-5">
        <Clock size={20} className="text-brand-orange flex-shrink-0 mt-0.5" />
        <div className="text-sm">
          {cancelled ? (
            <p className="text-red-700 font-medium">Order cancelled {fmt(order.cancelledAt)}. {order.cancelReason}</p>
          ) : order.status === 'DELIVERED' ? (
            <p className="text-green-700 font-medium">Delivered on {fmt(stamps.get('DELIVERED')?.at)}. Enjoy your meal!</p>
          ) : (
            <p className="text-brand-brown">
              Estimated delivery by <strong>{fmt(order.etaAt)}</strong> (approx. {order.etaMinutes} min from placing).
            </p>
          )}
        </div>
      </div>

      <ol className="relative ml-2">
        {PIPELINE.map((step, i) => {
          const done = deliveredIdx >= i && !cancelled
          const current = deliveredIdx === i
          const stamp = stamps.get(step.status)
          return (
            <li key={step.status} className="relative flex gap-4 pb-6 last:pb-0">
              {i < PIPELINE.length - 1 && (
                <span className={clsx('absolute left-[15px] top-8 bottom-0 w-0.5', done ? 'bg-brand-orange' : 'bg-orange-100')} />
              )}
              <span className={clsx(
                'relative z-10 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border-2',
                done ? 'bg-brand-orange border-brand-orange text-white'
                  : 'bg-white border-orange-200 text-brand-brown-light'
              )}>
                {step.icon}
              </span>
              <div className="pt-1">
                <p className={clsx('font-semibold text-sm', done ? 'text-brand-brown' : 'text-brand-brown-light')}>
                  {step.label} {current && !cancelled && <span className="text-brand-orange text-xs ml-1">• current</span>}
                </p>
                <p className="text-xs text-brand-brown-light">{stamp ? fmt(stamp.at) : 'Pending'}</p>
                {stamp?.note && <p className="text-xs text-brand-orange mt-0.5">{stamp.note}</p>}
              </div>
            </li>
          )
        })}
      </ol>

      {cancelled && (
        <div className="mt-4 flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700">
          <X size={16} className="mt-0.5 flex-shrink-0" />
          <span>This order was cancelled and is kept separately from your active deliveries. Reason: {order.cancelReason || 'not specified'}.</span>
        </div>
      )}

      <p className="text-xs text-brand-brown-light mt-4">
        Demo tracking mode: status updates and timestamps are recorded by the restaurant dashboard. This build has no GPS or live-location integration.
      </p>
    </div>
  )
}
