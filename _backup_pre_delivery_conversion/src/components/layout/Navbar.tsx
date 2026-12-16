import React, { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ChefHat, Menu, X, User, LogOut, BookOpen,
  Mic, Camera, Heart, MapPin, Calendar, Home, MessageCircle
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import clsx from 'clsx'

const NAV_LINKS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/recipes', label: 'AI Recipes', icon: BookOpen },
  { to: '/meal-planner', label: 'Meal Planner', icon: Calendar },
  { to: '/voice-chef', label: 'Voice Chef', icon: Mic },
  { to: '/healthy', label: 'Healthy Foods', icon: Heart },
  { to: '/regional', label: 'Regional Recipes', icon: MapPin },
  { to: '/about', label: 'About', icon: ChefHat },
]

export default function Navbar() {
  const { user, isAuthenticated, logout, setChatOpen } = useApp()
  const [isMenuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  return (
    <nav
      className={clsx(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        scrolled
          ? 'bg-white/95 backdrop-blur-md shadow-md'
          : 'bg-white/80 backdrop-blur-sm'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 bg-gradient-to-br from-brand-orange to-brand-gold rounded-xl flex items-center justify-center text-xl shadow-md group-hover:scale-105 transition-transform">
              🍳
            </div>
            <div className="hidden sm:block">
              <span className="text-xl font-display font-bold text-brand-brown">
                Dharma <span className="text-brand-orange">Chef</span>
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={clsx(
                  'px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                  location.pathname === to
                    ? 'text-brand-orange bg-orange-50'
                    : 'text-brand-brown hover:text-brand-orange hover:bg-orange-50'
                )}
              >
                {label}
              </Link>
            ))}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {/* Ask Dharma Button */}
            <button
              onClick={() => setChatOpen(true)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 bg-orange-50 text-brand-orange rounded-lg text-sm font-medium hover:bg-orange-100 transition-colors"
            >
              <MessageCircle size={16} />
              <span className="hidden md:inline">Ask Dharma</span>
            </button>

            {/* Auth */}
            {isAuthenticated && user ? (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-orange-50 transition-colors"
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-brand-orange to-brand-gold rounded-full flex items-center justify-center text-white text-sm font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden md:block text-sm font-medium text-brand-brown">{user.name.split(' ')[0]}</span>
                </button>
                {profileOpen && (
                  <div className="absolute right-0 top-12 w-52 bg-white rounded-2xl shadow-card-hover border border-orange-100 overflow-hidden z-50">
                    <div className="p-4 bg-orange-50 border-b border-orange-100">
                      <p className="font-semibold text-brand-brown text-sm">{user.name}</p>
                      <p className="text-xs text-brand-brown-light truncate">{user.email}</p>
                    </div>
                    <div className="p-2">
                      <Link
                        to="/profile"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-brand-brown hover:bg-orange-50 transition-colors"
                      >
                        <User size={15} /> My Profile
                      </Link>
                      <button
                        onClick={() => { logout(); setProfileOpen(false) }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut size={15} /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-brand-brown hover:text-brand-orange transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-2 bg-brand-orange text-white text-sm font-semibold rounded-xl hover:bg-brand-orange-dark transition-colors shadow-sm"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMenuOpen(!isMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-brand-brown hover:bg-orange-50 transition-colors"
            >
              {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="lg:hidden bg-white border-t border-orange-100 shadow-lg animate-fade-in">
          <div className="px-4 py-4 space-y-1">
            {NAV_LINKS.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className={clsx(
                  'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all',
                  location.pathname === to
                    ? 'text-brand-orange bg-orange-50'
                    : 'text-brand-brown hover:text-brand-orange hover:bg-orange-50'
                )}
              >
                <Icon size={18} />
                {label}
              </Link>
            ))}
            <div className="pt-3 border-t border-orange-100">
              <button
                onClick={() => { setChatOpen(true); setMenuOpen(false) }}
                className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-sm font-medium text-brand-orange bg-orange-50"
              >
                <MessageCircle size={18} /> 🎙️ Ask Dharma
              </button>
            </div>
            {!isAuthenticated && (
              <div className="flex gap-2 pt-2">
                <Link to="/login" className="flex-1 text-center py-2.5 border-2 border-brand-orange text-brand-orange font-semibold rounded-xl text-sm">
                  Login
                </Link>
                <Link to="/signup" className="flex-1 text-center py-2.5 bg-brand-orange text-white font-semibold rounded-xl text-sm">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
