import React from 'react'
import { Link } from 'react-router-dom'
import { ChefHat, Heart, Instagram, Twitter, Youtube, Mail } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-brand-brown text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-brand-orange to-brand-gold rounded-xl flex items-center justify-center text-2xl">
                🍳
              </div>
              <span className="text-2xl font-display font-bold">
                Dharma <span className="text-brand-orange">Chef</span>
              </span>
            </Link>
            <p className="text-orange-200 text-sm leading-relaxed mb-6">
              "Your Ingredients. Your Taste. Your AI Chef."
            </p>
            <p className="text-orange-200 text-xs leading-relaxed">
              AI-powered Indian cooking assistant. Generate recipes, get Tamil voice guidance, and cook smarter every day.
            </p>
            <div className="flex items-center gap-3 mt-6">
              <a href="#" className="w-9 h-9 bg-white/10 rounded-lg flex items-center justify-center hover:bg-brand-orange transition-colors">
                <Instagram size={16} />
              </a>
              <a href="#" className="w-9 h-9 bg-white/10 rounded-lg flex items-center justify-center hover:bg-brand-orange transition-colors">
                <Twitter size={16} />
              </a>
              <a href="#" className="w-9 h-9 bg-white/10 rounded-lg flex items-center justify-center hover:bg-brand-orange transition-colors">
                <Youtube size={16} />
              </a>
              <a href="#" className="w-9 h-9 bg-white/10 rounded-lg flex items-center justify-center hover:bg-brand-orange transition-colors">
                <Mail size={16} />
              </a>
            </div>
          </div>

          {/* Features */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-orange-300 mb-4">Features</h4>
            <ul className="space-y-2.5">
              {[
                { to: '/recipes', label: 'AI Recipe Generator' },
                { to: '/voice-chef', label: 'Tamil Voice Chef 🎙️' },
                { to: '/photo-recipe', label: 'Photo → Recipe' },
                { to: '/meal-planner', label: '7-Day Meal Planner' },
                { to: '/healthy', label: 'Healthy Foods AI' },
                { to: '/regional', label: 'Regional Recipes' },
              ].map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="text-orange-200 text-sm hover:text-white transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Cuisines */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-orange-300 mb-4">Cuisines</h4>
            <ul className="space-y-2.5">
              {[
                '🇮🇳 Tamil Nadu', '🥥 Kerala', '🌶 Andhra',
                '🍚 Karnataka', '🧈 Punjab', '🥘 Rajasthan',
                '🐟 Bengal', '🌴 Goa',
              ].map(label => (
                <li key={label}>
                  <Link to="/regional" className="text-orange-200 text-sm hover:text-white transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-orange-300 mb-4">Support</h4>
            <ul className="space-y-2.5">
              {[
                { to: '/about', label: 'About Us' },
                { to: '/profile', label: 'My Profile' },
                { to: '/login', label: 'Login' },
                { to: '/signup', label: 'Sign Up' },
              ].map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="text-orange-200 text-sm hover:text-white transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 p-4 bg-white/5 rounded-xl">
              <p className="text-xs text-orange-200 leading-relaxed">
                ⚠️ Nutritional values are approximate estimates. This platform does not provide medical or dietary advice. Consult a qualified professional for health-related decisions.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-orange-300 text-sm">
            © {new Date().getFullYear()} Dharma Chef. All rights reserved.
          </p>
          <p className="text-orange-300 text-sm flex items-center gap-1">
            Made with <Heart size={14} className="text-brand-orange fill-brand-orange" /> for Indian food lovers
          </p>
        </div>
      </div>
    </footer>
  )
}
