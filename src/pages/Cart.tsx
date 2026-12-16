import React, { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Minus, Trash2, ShoppingCart, Bike } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { CustomizationSummary } from '../components/ui/CustomizationPanel'

export default function Cart() {
  const { cart, cartBusy, authUser, authReady, setCartQty, removeCartLine, loadCart } = useApp()
  const navigate = useNavigate()

  useEffect(() => {
    if (authUser) void loadCart()
  }, [authUser, loadCart])

  if (!authReady) return <div className="max-w-3xl mx-auto px-4 py-16 text-center text-brand-brown-light">Checking your session...</div>

  if (!authUser) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="text-6xl mb-4">🛒</div>
        <h2 className="text-2xl font-display font-bold text-brand-brown mb-2">Sign in to use your cart</h2>
        <p className="text-brand-brown-light text-sm mb-6">Your cart is stored securely against your account on the server.</p>
        <div className="flex gap-3 justify-center">
          <Link to="/login" className="btn-secondary">Login</Link>
          <Link to="/signup" className="btn-primary">Sign Up Free</Link>
        </div>
      </div>
    )
  }

  const items = cart?.items ?? []

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 bg-orange-100 text-brand-orange px-4 py-2 rounded-full text-sm font-medium mb-4">
          <ShoppingCart size={16} /> Your Cart
        </div>
        <h1 className="section-title">Review Your Order</h1>
      </div>

      {items.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-6xl mb-3">🍽</div>
          <h3 className="font-display font-bold text-brand-brown mb-1">Your cart is empty</h3>
          <p className="text-brand-brown-light text-sm mb-5">Add a few dishes from the menu and they will appear here.</p>
          <Link to="/menu" className="btn-primary">Browse Menu</Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            {items.map((line, idx) => {
              const custKey = (line as { custKey?: string }).custKey ?? ''
              const addOnTotal = line.customization?.addOnTotal ?? 0
              const unitPrice = line.price + addOnTotal
              return (
                <div key={`${line.foodId}-${custKey}-${idx}`} className="card p-4">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-orange-100">
                      {line.image
                        ? <img src={line.image} alt={line.name} className="w-full h-full object-cover" />
                        : <div className="w-full h-full flex items-center justify-center text-2xl">🍽</div>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link to={`/food/${line.foodId}`} className="font-semibold text-brand-brown hover:text-brand-orange text-sm">
                        {line.name}
                      </Link>
                      <p className="text-xs text-brand-brown-light">
                        ₹{unitPrice} each{addOnTotal > 0 && <span className="text-brand-orange"> (base ₹{line.price} + ₹{addOnTotal} extras)</span>}
                        {' '}· {line.veg ? 'Veg' : 'Non-veg'}
                      </p>
                      {/* Customization summary */}
                      <CustomizationSummary customization={line.customization} />
                      {!line.available && <p className="text-xs text-red-500 mt-1">Currently unavailable — remove before checkout.</p>}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button onClick={() => void setCartQty(line.foodId, line.qty - 1, custKey)} disabled={cartBusy}
                        className="w-8 h-8 border border-orange-200 rounded-lg flex items-center justify-center text-brand-brown hover:bg-orange-50 disabled:opacity-40">
                        <Minus size={13} />
                      </button>
                      <span className="w-6 text-center font-bold text-brand-brown text-sm">{line.qty}</span>
                      <button onClick={() => void setCartQty(line.foodId, line.qty + 1, custKey)} disabled={cartBusy || line.qty >= 20}
                        className="w-8 h-8 border border-orange-200 rounded-lg flex items-center justify-center text-brand-brown hover:bg-orange-50 disabled:opacity-40">
                        <Plus size={13} />
                      </button>
                    </div>
                    <div className="text-right flex-shrink-0 min-w-[4rem]">
                      <div className="font-bold text-brand-orange text-sm">₹{line.lineTotal}</div>
                    </div>
                    <button onClick={() => void removeCartLine(line.foodId, custKey)} disabled={cartBusy}
                      className="p-2 text-brand-brown-light hover:text-red-500 flex-shrink-0 disabled:opacity-40" title="Remove">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="card p-5 h-fit sticky top-24">
            <h3 className="font-display font-bold text-brand-brown mb-4">Bill Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-brand-brown">
                <span>Subtotal</span><span>₹{cart?.subtotal ?? 0}</span>
              </div>
              <div className="flex justify-between text-brand-brown">
                <span className="flex items-center gap-1"><Bike size={13} /> Delivery charge</span>
                <span>{(cart?.deliveryFee ?? 0) === 0 ? <span className="text-green-600 font-semibold">FREE</span> : `₹${cart?.deliveryFee}`}</span>
              </div>
              {(cart?.subtotal ?? 0) < 499 && (
                <p className="text-xs text-brand-orange">Add ₹{499 - (cart?.subtotal ?? 0)} more for free delivery.</p>
              )}
              <div className="border-t border-orange-100 pt-2 mt-2 flex justify-between font-bold text-brand-brown">
                <span>To pay</span><span className="text-brand-orange">₹{cart?.total ?? 0}</span>
              </div>
            </div>
            <button onClick={() => navigate('/checkout')} disabled={cartBusy || items.some(l => !l.available)} className="btn-primary w-full mt-5">
              Proceed to Checkout
            </button>
            {items.some(l => !l.available) && <p className="text-xs text-red-500 mt-2">Remove unavailable items to continue.</p>}
            <Link to="/menu" className="block text-center text-brand-orange text-sm mt-3 hover:underline">Add more dishes</Link>
          </div>
        </div>
      )}
    </div>
  )
}
