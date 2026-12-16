import React from 'react'
import { Link } from 'react-router-dom'
import { Heart, Instagram, Twitter, Youtube, Mail } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-brand-brown text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-brand-orange to-brand-gold rounded-xl flex items-center justify-center text-2xl">🍳</div>
              <span className="text-2xl font-display font-bold">Dharma <span className="text-brand-orange">Chef</span></span>
            </Link>
            <p className="text-orange-200 text-sm leading-relaxed mb-4">
              Food Delivery & Order Tracking System. Order from the Dharma Kitchen menu and follow every step from kitchen to door.
            </p>
            <p className="text-orange-300 text-xs leading-relaxed">
              Demo mode: food listings, the restaurant dashboard and delivery tracking run on the bundled demo dataset and backend. Chef Dharma's original cooking tools are preserved under Chef Tools.
            </p>
            <div className="flex items-center gap-3 mt-6">
              <a href="#" className="w-9 h-9 bg-white/10 rounded-lg flex items-center justify-center hover:bg-brand-orange transition-colors"><Instagram size={16} /></a>
              <a href="#" className="w-9 h-9 bg-white/10 rounded-lg flex items-center justify-center hover:bg-brand-orange transition-colors"><Twitter size={16} /></a>
              <a href="#" className="w-9 h-9 bg-white/10 rounded-lg flex items-center justify-center hover:bg-brand-orange transition-colors"><Youtube size={16} /></a>
              <a href="#" className="w-9 h-9 bg-white/10 rounded-lg flex items-center justify-center hover:bg-brand-orange transition-colors"><Mail size={16} /></a>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-orange-300 mb-4">Order</h4>
            <ul className="space-y-2.5">
              {[
                { to: '/menu', label: 'Browse Menu' },
                { to: '/cart', label: 'Your Cart' },
                { to: '/checkout', label: 'Checkout' },
                { to: '/orders', label: 'Order History & Tracking' },
                { to: '/profile', label: 'My Profile' },
              ].map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="text-orange-200 text-sm hover:text-white transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-orange-300 mb-4">Chef Tools</h4>
            <ul className="space-y-2.5">
              {[
                { to: '/chef/recipes', label: 'AI Recipe Generator' },
                { to: '/chef/voice-chef', label: 'Tamil Voice Chef 🎙️' },
                { to: '/chef/photo-recipe', label: 'Photo → Ingredients' },
                { to: '/chef/meal-planner', label: '7-Day Meal Planner' },
                { to: '/chef/substitution', label: 'Smart Substitutions' },
              ].map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="text-orange-200 text-sm hover:text-white transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-orange-300 mb-4">Restaurant & Support</h4>
            <ul className="space-y-2.5">
              {[
                { to: '/admin/login', label: 'Restaurant Admin Login' },
                { to: '/about', label: 'About Us' },
                { to: '/signup', label: 'Create Account' },
                { to: '/login', label: 'Customer Login' },
              ].map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="text-orange-200 text-sm hover:text-white transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 p-4 bg-white/5 rounded-xl">
              <p className="text-xs text-orange-200 leading-relaxed">
                ⚠️ Prices and delivery estimates are demo data. Allergen and nutrition details on dish pages are informational — verify with the restaurant.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-orange-300 text-sm">© {new Date().getFullYear()} Chef Dharma — Food Delivery & Order Tracking System.</p>
          <p className="text-orange-300 text-sm flex items-center gap-1">
            Made with <Heart size={14} className="text-brand-orange fill-brand-orange" /> for Indian food lovers
          </p>
        </div>
      </div>
    </footer>
  )
}
