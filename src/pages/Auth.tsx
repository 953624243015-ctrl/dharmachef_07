import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Mail, Lock, User, Phone, AlertCircle } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { apiLogin, apiRegister } from '../services/api'
import { ApiError } from '../services/api'

interface AuthProps {
  mode: 'login' | 'signup'
}

export default function Auth({ mode }: AuthProps) {
  const { authLogin } = useApp()
  const navigate = useNavigate()
  const location = useLocation() as { state?: { from?: string } }

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const goBack = () => navigate(location.state?.from || '/menu')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (mode === 'signup') {
      if (form.name.trim().length < 2) return setError('Enter your full name.')
      if (form.password !== form.confirmPassword) return setError('Passwords do not match.')
    }
    setLoading(true)
    try {
      const user = mode === 'signup'
        ? await apiRegister(form.name.trim(), form.email.trim(), form.password, form.phone.trim())
        : await apiLogin(form.email.trim(), form.password)
      authLogin(user)
      goBack()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Authentication failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-brand-brown via-brand-brown-light to-orange-900 text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-orange/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-brand-gold/15 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 bg-gradient-to-br from-brand-orange to-brand-gold rounded-2xl flex items-center justify-center text-2xl">🍳</div>
            <span className="text-2xl font-display font-bold">Chef Dharma</span>
          </Link>
          <h2 className="text-4xl font-display font-bold mb-4 leading-tight">Order food.<br />Track it live.</h2>
          <p className="text-orange-200 text-lg leading-relaxed max-w-md">
            One account for the full Dharma Kitchen menu, your cart, order history and step-by-step delivery tracking.
          </p>
        </div>
        <div className="relative z-10 space-y-4">
          {[
            { icon: '🍛', text: 'Full menu across 7 categories' },
            { icon: '🛒', text: 'Cart saved to your account' },
            { icon: '🚴', text: 'Timestamped delivery tracking' },
            { icon: '🍳', text: 'Bonus: original Chef Dharma cooking tools' },
          ].map(({ icon, text }) => (
            <div key={text} className="flex items-center gap-3 text-orange-200">
              <span className="text-xl">{icon}</span><span className="text-sm">{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Form panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-brand-cream">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 justify-center mb-8">
            <div className="w-10 h-10 bg-gradient-to-br from-brand-orange to-brand-gold rounded-xl flex items-center justify-center text-xl">🍳</div>
            <span className="text-xl font-display font-bold text-brand-brown">Chef Dharma</span>
          </div>

          <div className="card p-8">
            <h1 className="text-2xl font-display font-bold text-brand-brown mb-1">
              {mode === 'login' ? 'Welcome back!' : 'Create your account'}
            </h1>
            <p className="text-brand-brown-light text-sm mb-6">
              {mode === 'login' ? 'Sign in to order food and track deliveries.' : 'Sign up to start ordering from Dharma Kitchen.'}
            </p>

            <form onSubmit={submit} className="space-y-4">
              {mode === 'signup' && (
                <div className="relative">
                  <User size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-300" />
                  <input type="text" placeholder="Your full name" value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })} className="input-field pl-11" />
                </div>
              )}
              {mode === 'signup' && (
                <div className="relative">
                  <Phone size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-300" />
                  <input type="tel" placeholder="Phone number (for delivery)" value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })} className="input-field pl-11" />
                </div>
              )}

              <div className="relative">
                <Mail size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-300" />
                <input type="email" placeholder="Email address" value={form.email} required
                  onChange={e => setForm({ ...form, email: e.target.value })} className="input-field pl-11" />
              </div>

              <div className="relative">
                <Lock size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-300" />
                <input type={showPass ? 'text' : 'password'} placeholder="Password (min 6 characters)" value={form.password} required
                  onChange={e => setForm({ ...form, password: e.target.value })} className="input-field pl-11 pr-11" />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-orange-300 hover:text-brand-brown">
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>

              {mode === 'signup' && (
                <div className="relative">
                  <Lock size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-300" />
                  <input type={showPass ? 'text' : 'password'} placeholder="Confirm password" value={form.confirmPassword}
                    onChange={e => setForm({ ...form, confirmPassword: e.target.value })} className="input-field pl-11" />
                </div>
              )}

              {error && (
                <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl p-3 text-red-700 text-sm">
                  <AlertCircle size={16} className="mt-0.5" /> {error}
                </div>
              )}

              <button type="submit" disabled={loading} className="btn-primary w-full py-4 text-base">
                {loading
                  ? <><span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> {mode === 'login' ? 'Signing in...' : 'Creating account...'}</>
                  : mode === 'login' ? '🔐 Sign In' : '🚀 Create Account'}
              </button>
            </form>

            <p className="text-center text-sm text-brand-brown-light mt-6">
              {mode === 'login' ? (
                <>Don&apos;t have an account? <Link to="/signup" className="text-brand-orange font-semibold hover:underline">Sign up free</Link></>
              ) : (
                <>Already have an account? <Link to="/login" className="text-brand-orange font-semibold hover:underline">Sign in</Link></>
              )}
            </p>
            <p className="text-center text-xs text-brand-brown-light mt-3">
              Restaurant staff? <Link to="/admin/login" className="text-brand-orange hover:underline">Admin login</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
