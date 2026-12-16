import React, { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ChefHat, Menu, X, User, LogOut, Utensils, ReceiptText, ShoppingCart,
  Info, MessageCircle, Bike,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import clsx from 'clsx'

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/menu', label: 'Menu' },
  { to: '/orders', label: 'My Orders', authOnly: true },
  { to: '/about', label: 'About' },
]

export default function Navbar() {
  const { authUser, authLogout, isAdmin, adminLogout, setChatOpen, cartCount } = useApp()
  const [isMenuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setMenuOpen(false) }, [location.pathname])

  const signOut = () => {
    if (isAdmin) { adminLogout(); navigate('/admin/login'); return }
    authLogout()
    navigate('/')
  }

  const visibleLinks = NAV_LINKS.filter(l => !l.authOnly || authUser)

  return (
    <nav className={clsx(
      'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
      scrolled ? 'bg-white/95 backdrop-blur-md shadow-md' : 'bg-white/80 backdrop-blur-sm'
    )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 bg-gradient-to-br from-brand-orange to-brand-gold rounded-xl flex items-center justify-center text-xl shadow-md group-hover:scale-105 transition-transform">
              🍳
            </div>
            <div className="hidden sm:block leading-tight">
              <span className="text-lg font-display font-bold text-brand-brown block">
                Chef <span className="text-brand-orange">Dharma</span>
              </span>
              <span className="text-[10px] uppercase tracking-wider text-brand-brown-light">Food Delivery & Tracking</span>
            </div>
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-1">
            {visibleLinks.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={clsx(
                  'px-3 py-2 rounded-lg text-sm font-medium transition-all',
                  location.pathname === to ? 'text-brand-orange bg-orange-50' : 'text-brand-brown hover:text-brand-orange hover:bg-orange-50'
                )}
              >
                {label}
              </Link>
            ))}
            <Link
              to="/chef/recipes"
              className={clsx(
                'px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1 transition-all',
                location.pathname.startsWith('/chef') ? 'text-brand-orange bg-orange-50' : 'text-brand-brown hover:text-brand-orange hover:bg-orange-50'
              )}
            >
              <ChefHat size={15} /> Chef Tools
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setChatOpen(true)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 bg-orange-50 text-brand-orange rounded-lg text-sm font-medium hover:bg-orange-100 transition-colors"
            >
              <MessageCircle size={16} />
              <span className="hidden md:inline">Ask Dharma</span>
            </button>

            {/* Cart with live item count */}
            <Link to="/cart" className="relative px-3 py-2 bg-brand-orange text-white rounded-xl text-sm font-semibold hover:bg-brand-orange-dark transition-colors flex items-center gap-1.5">
              <ShoppingCart size={16} />
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 bg-brand-brown text-white text-[11px] font-bold rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            {authUser ? (
              <div className="flex items-center gap-2">
                <Link to="/profile" className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-orange-50 transition-colors">
                  <div className="w-8 h-8 bg-gradient-to-br from-brand-orange to-brand-gold rounded-full flex items-center justify-center text-white text-sm font-bold">
                    {authUser.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden md:block text-sm font-medium text-brand-brown">{authUser.name.split(' ')[0]}</span>
                </Link>
                <button onClick={signOut} className="p-2 text-brand-brown-light hover:text-red-500 transition-colors" title="Sign out">
                  <LogOut size={18} />
                </button>
              </div>
            ) : isAdmin ? (
              <div className="flex items-center gap-2">
                <Link to="/admin" className="px-3 py-2 text-sm font-semibold text-brand-orange bg-orange-50 rounded-xl">Admin Dashboard</Link>
                <button onClick={signOut} className="p-2 text-brand-brown-light hover:text-red-500 transition-colors" title="Sign out">
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link to="/login" className="px-4 py-2 text-sm font-medium text-brand-brown hover:text-brand-orange transition-colors">Login</Link>
                <Link to="/signup" className="px-4 py-2 bg-brand-brown text-white text-sm font-semibold rounded-xl hover:bg-brand-brown-light transition-colors">Sign Up</Link>
              </div>
            )}

            {!isAdmin && (
              <Link to="/admin/login" className="hidden xl:flex items-center gap-1.5 px-3 py-2 border border-orange-200 text-brand-brown-light text-xs font-medium rounded-lg hover:border-brand-orange hover:text-brand-orange transition-colors">
                <Bike size={14} /> Restaurant Admin
              </Link>
            )}

            <button onClick={() => setMenuOpen(!isMenuOpen)} className="lg:hidden p-2 rounded-lg text-brand-brown hover:bg-orange-50">
              {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="lg:hidden bg-white border-t border-orange-100 shadow-lg">
          <div className="px-4 py-4 space-y-1">
            {visibleLinks.map(({ to, label }) => (
              <Link key={to} to={to} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-brand-brown hover:bg-orange-50">
                {label}
              </Link>
            ))}
            <Link to="/chef/recipes" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-brand-brown hover:bg-orange-50">
              <ChefHat size={16} /> Chef Tools
            </Link>
            {!authUser && !isAdmin && (
              <div className="flex gap-2 pt-2">
                <Link to="/login" className="flex-1 text-center py-2.5 border-2 border-brand-orange text-brand-orange font-semibold rounded-xl text-sm">Login</Link>
                <Link to="/signup" className="flex-1 text-center py-2.5 bg-brand-orange text-white font-semibold rounded-xl text-sm">Sign Up</Link>
              </div>
            )}
            <Link to="/admin/login" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-brand-brown-light hover:bg-orange-50">
              <Utensils size={16} /> Restaurant Admin
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}
