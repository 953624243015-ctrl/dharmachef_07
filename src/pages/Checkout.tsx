import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapPin, Phone, User, Bike, ShieldCheck, Download } from 'lucide-react'
import { apiAddresses, apiAddAddress, apiPlaceOrder, ApiError } from '../services/api'
import { generateOrderPDF } from '../services/pdfService'
import { useApp } from '../context/AppContext'
import { CustomizationSummary } from '../components/ui/CustomizationPanel'
import type { Address, DeliveryOrder } from '../types'

export default function Checkout() {
  const { cart, authUser, clearCartState } = useApp()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: authUser?.name ?? '',
    phone: authUser?.phone ?? '',
    label: 'Home',
    line1: '',
    city: '',
    pincode: '',
  })
  const [addresses, setAddresses] = useState<Address[]>([])
  const [error, setError] = useState('')
  const [placing, setPlacing] = useState(false)
  const [saveAddr, setSaveAddr] = useState(true)
  const [placedOrder, setPlacedOrder] = useState<DeliveryOrder | null>(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const list = await apiAddresses()
        if (!cancelled) setAddresses(list)
      } catch { /* optional */ }
    })()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (authUser) setForm(f => ({ ...f, name: f.name || authUser.name, phone: f.phone || authUser.phone }))
  }, [authUser])

  const items = cart?.items ?? []

  const useSaved = (a: Address) =>
    setForm(f => ({ ...f, label: a.label, line1: a.line1, city: a.city, pincode: a.pincode, phone: a.phone }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (items.length === 0) return setError('Your cart is empty.')
    if (items.some(l => !l.available)) return setError('Some items became unavailable. Please update your cart.')
    setPlacing(true)
    try {
      if (saveAddr) {
        try { await apiAddAddress({ label: form.label, line1: form.line1, city: form.city, pincode: form.pincode, phone: form.phone }) } catch { /* non-fatal */ }
      }
      const order = await apiPlaceOrder({
        name: form.name,
        phone: form.phone,
        address: { label: form.label, line1: form.line1, city: form.city, pincode: form.pincode },
      })
      // Store the order for the PDF option, then clear the cart and navigate
      setPlacedOrder(order)
      clearCartState()
      // Auto-generate PDF — if it fails, don't block navigation
      try { generateOrderPDF(order) } catch (pdfErr) { console.warn('PDF generation failed:', pdfErr) }
      navigate(`/orders/${order.id}`, { state: { placed: true } })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not place the order.')
    } finally {
      setPlacing(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 bg-orange-100 text-brand-orange px-4 py-2 rounded-full text-sm font-medium mb-4">
          <ShieldCheck size={16} /> Checkout
        </div>
        <h1 className="section-title">Delivery Details</h1>
        <p className="section-subtitle">Cash on delivery (demo) — no payment gateway configured</p>
      </div>

      {items.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-5xl mb-3">🛒</div>
          <p className="text-brand-brown-light mb-4">Nothing to check out — your cart is empty.</p>
          <button onClick={() => navigate('/menu')} className="btn-primary">Browse Menu</button>
        </div>
      ) : (
        <form onSubmit={submit} className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {addresses.length > 0 && (
              <div className="card p-5">
                <h3 className="font-bold text-brand-brown mb-3">Saved addresses</h3>
                <div className="space-y-2">
                  {addresses.map(a => (
                    <button type="button" key={a.id} onClick={() => useSaved(a)}
                      className="w-full text-left px-4 py-3 border border-orange-200 rounded-xl hover:border-brand-orange transition-colors">
                      <span className="text-sm font-semibold text-brand-brown">{a.label}</span>
                      <span className="block text-xs text-brand-brown-light">{a.line1}, {a.city} — {a.pincode}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="card p-5">
              <h3 className="font-bold text-brand-brown mb-4 flex items-center gap-2">
                <MapPin size={16} className="text-brand-orange" /> Delivery address
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-brand-brown mb-1">Full name</label>
                  <div className="relative">
                    <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-orange-300" />
                    <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="input-field pl-10" placeholder="Name for delivery" required />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-brand-brown mb-1">Phone number</label>
                  <div className="relative">
                    <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-orange-300" />
                    <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="input-field pl-10" placeholder="10-digit phone" required />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-brand-brown mb-1">Address (house / street / landmark)</label>
                  <input value={form.line1} onChange={e => setForm({ ...form, line1: e.target.value })} className="input-field" placeholder="e.g. 12, Gandhi Street, near bus stop" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-brand-brown mb-1">City</label>
                  <input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} className="input-field" placeholder="Chennai" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-brand-brown mb-1">Pincode</label>
                  <input value={form.pincode} onChange={e => setForm({ ...form, pincode: e.target.value })} className="input-field" placeholder="600001" required />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-brand-brown mb-1">Label</label>
                  <input value={form.label} onChange={e => setForm({ ...form, label: e.target.value })} className="input-field" placeholder="Home / Work" />
                </div>
              </div>
              <label className="flex items-center gap-2 mt-4 text-sm text-brand-brown-light">
                <input type="checkbox" checked={saveAddr} onChange={e => setSaveAddr(e.target.checked)} className="accent-brand-orange" />
                Save this address to my account
              </label>
            </div>
          </div>

          <div className="card p-5 h-fit sticky top-24">
            <h3 className="font-display font-bold text-brand-brown mb-4">Order Summary</h3>
            <div className="space-y-3 max-h-64 overflow-y-auto chat-scroll pr-1">
              {items.map((l, idx) => (
                <div key={`${l.foodId}-${idx}`} className="border-b border-orange-50 pb-2 last:border-0">
                  <div className="flex justify-between text-sm text-brand-brown">
                    <span className="truncate pr-2 font-medium">{l.qty} × {l.name}</span>
                    <span className="flex-shrink-0">₹{l.lineTotal}</span>
                  </div>
                  <CustomizationSummary customization={l.customization} />
                </div>
              ))}
            </div>
            <div className="border-t border-orange-100 mt-3 pt-3 space-y-1 text-sm">
              <div className="flex justify-between text-brand-brown">
                <span>Subtotal</span><span>₹{cart?.subtotal ?? 0}</span>
              </div>
              <div className="flex justify-between text-brand-brown">
                <span className="flex items-center gap-1"><Bike size={13} /> Delivery</span>
                <span>{(cart?.deliveryFee ?? 0) === 0 ? 'FREE' : `₹${cart?.deliveryFee}`}</span>
              </div>
              <div className="flex justify-between font-bold text-brand-brown pt-1 border-t border-orange-50 mt-1">
                <span>Total payable</span><span className="text-brand-orange">₹{cart?.total ?? 0}</span>
              </div>
            </div>

            {error && <p className="text-red-500 text-xs mt-3">{error}</p>}

            <button type="submit" disabled={placing} className="btn-primary w-full mt-5">
              {placing ? 'Placing order...' : 'Place Order'}
            </button>
            <p className="text-[11px] text-brand-brown-light mt-2 text-center">
              A PDF invoice downloads automatically on successful order. Demo checkout: no payment gateway.
            </p>
          </div>
        </form>
      )}
    </div>
  )
}
