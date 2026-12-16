import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogOut, ReceiptText, MapPin, Plus, Phone, Mail } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { apiAddresses, apiAddAddress, apiMyOrders } from '../services/api'
import { ApiError } from '../services/api'
import type { Address, DeliveryOrder } from '../types'

export default function Profile() {
  const { authUser, authLogout } = useApp()
  const navigate = useNavigate()
  const [orders, setOrders] = useState<DeliveryOrder[]>([])
  const [addresses, setAddresses] = useState<Address[]>([])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [newAddr, setNewAddr] = useState({ label: 'Home', line1: '', city: '', pincode: '', phone: '' })

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const [o, a] = await Promise.all([apiMyOrders(), apiAddresses()])
        if (!cancelled) { setOrders(o); setAddresses(a) }
      } catch (e) {
        if (!cancelled) setError(e instanceof ApiError ? e.message : 'Could not load your profile data.')
      }
    })()
    return () => { cancelled = true }
  }, [])

  const addAddress = async () => {
    setError('')
    setSaving(true)
    try {
      const a = await apiAddAddress(newAddr)
      setAddresses(prev => [...prev, a])
      setNewAddr({ label: 'Home', line1: '', city: '', pincode: '', phone: '' })
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not save the address.')
    } finally {
      setSaving(false)
    }
  }

  if (!authUser) return null

  const delivered = orders.filter(o => o.status === 'DELIVERED')
  const spend = orders.filter(o => o.status !== 'CANCELLED').reduce((s, o) => s + o.total, 0)

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="card p-6 mb-6 flex flex-col sm:flex-row gap-6 items-start">
        <div className="w-24 h-24 bg-gradient-to-br from-brand-orange to-brand-gold rounded-2xl flex items-center justify-center text-4xl text-white font-display font-bold shadow-lg">
          {authUser.name.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-display font-bold text-brand-brown">{authUser.name}</h1>
          <p className="text-brand-brown-light text-sm flex items-center gap-1 mt-1"><Mail size={13} /> {authUser.email}</p>
          {authUser.phone && <p className="text-brand-brown-light text-sm flex items-center gap-1"><Phone size={13} /> {authUser.phone}</p>}
          <p className="text-xs text-brand-brown-light mt-2">Member since {new Date(authUser.createdAt).toLocaleDateString()}</p>
        </div>
        <button
          onClick={() => { authLogout(); navigate('/') }}
          className="px-4 py-2 text-sm font-medium text-red-600 border-2 border-red-200 rounded-xl hover:bg-red-50 transition-colors"
        >
          <LogOut size={15} className="inline mr-1" /> Sign Out
        </button>
      </div>

      {error && <p className="text-red-500 text-sm mb-6">{error}</p>}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="card p-5 text-center">
          <ReceiptText size={22} className="text-brand-orange mx-auto mb-2" />
          <div className="text-2xl font-bold text-brand-orange">{orders.length}</div>
          <div className="text-xs text-brand-brown-light">Total orders</div>
        </div>
        <div className="card p-5 text-center">
          <div className="text-2xl font-bold text-green-600 mt-1">{delivered.length}</div>
          <div className="text-xs text-brand-brown-light mt-1">Delivered</div>
        </div>
        <div className="card p-5 text-center">
          <div className="text-2xl font-bold text-brand-brown mt-1">₹{spend}</div>
          <div className="text-xs text-brand-brown-light mt-1">Total spend</div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent orders */}
        <div className="card p-5">
          <h3 className="font-display font-bold text-brand-brown text-lg mb-4">Recent Orders</h3>
          {orders.length === 0 ? (
            <div className="text-center py-6">
              <p className="text-brand-brown-light text-sm mb-3">No orders yet.</p>
              <Link to="/menu" className="btn-primary text-sm">Browse Menu</Link>
            </div>
          ) : (
            <div className="space-y-2">
              {orders.slice(0, 5).map(o => (
                <Link key={o.id} to={`/orders/${o.id}`} className="flex items-center justify-between px-3 py-2.5 bg-orange-50 rounded-xl hover:bg-orange-100 transition-colors">
                  <div>
                    <p className="text-sm font-semibold text-brand-brown">{o.code}</p>
                    <p className="text-xs text-brand-brown-light">{o.statusLabel} · {new Date(o.placedAt).toLocaleDateString()}</p>
                  </div>
                  <span className="font-bold text-brand-orange text-sm">₹{o.total}</span>
                </Link>
              ))}
              <Link to="/orders" className="block text-center text-brand-orange text-sm mt-2 hover:underline">View all orders →</Link>
            </div>
          )}
        </div>

        {/* Addresses */}
        <div className="card p-5">
          <h3 className="font-display font-bold text-brand-brown text-lg mb-4 flex items-center gap-2">
            <MapPin size={17} className="text-brand-orange" /> Delivery Addresses
          </h3>
          <div className="space-y-2 mb-4">
            {addresses.length === 0 && <p className="text-brand-brown-light text-sm">No saved addresses yet.</p>}
            {addresses.map(a => (
              <div key={a.id} className="px-3 py-2.5 bg-orange-50 rounded-xl">
                <p className="text-sm font-semibold text-brand-brown">{a.label}</p>
                <p className="text-xs text-brand-brown-light">{a.line1}, {a.city} — {a.pincode} · {a.phone}</p>
              </div>
            ))}
          </div>

          <div className="border-t border-orange-100 pt-4">
            <p className="text-sm font-semibold text-brand-brown mb-2">Add a new address</p>
            <div className="grid grid-cols-2 gap-2 mb-2">
              <input value={newAddr.label} onChange={e => setNewAddr({ ...newAddr, label: e.target.value })} className="input-field" placeholder="Label (Home)" />
              <input value={newAddr.phone} onChange={e => setNewAddr({ ...newAddr, phone: e.target.value })} className="input-field" placeholder="Phone" />
              <input value={newAddr.line1} onChange={e => setNewAddr({ ...newAddr, line1: e.target.value })} className="input-field col-span-2" placeholder="House / street / landmark" />
              <input value={newAddr.city} onChange={e => setNewAddr({ ...newAddr, city: e.target.value })} className="input-field" placeholder="City" />
              <input value={newAddr.pincode} onChange={e => setNewAddr({ ...newAddr, pincode: e.target.value })} className="input-field" placeholder="Pincode" />
            </div>
            <button onClick={addAddress} disabled={saving} className="btn-primary w-full py-2.5 text-sm">
              <Plus size={15} /> {saving ? 'Saving...' : 'Save Address'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
