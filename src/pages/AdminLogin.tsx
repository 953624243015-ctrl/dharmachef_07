import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Lock, Mail, ShieldCheck, AlertCircle } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { apiAdminLogin } from '../services/api'
import { ApiError } from '../services/api'

export default function AdminLogin() {
  const { adminLogin } = useApp()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const admin = await apiAdminLogin(email.trim(), password)
      adminLogin(admin)
      navigate('/admin')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Admin login failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-brand-brown to-orange-900">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="w-14 h-14 mx-auto bg-gradient-to-br from-brand-orange to-brand-gold rounded-2xl flex items-center justify-center text-3xl shadow-lg mb-3">🍳</div>
          <h1 className="text-2xl font-display font-bold text-white">Dharma Kitchen — Admin</h1>
          <p className="text-orange-200 text-sm">Restaurant dashboard for orders, menu and customers</p>
        </div>

        <form onSubmit={submit} className="card p-8">
          <div className="flex items-center gap-2 mb-6 text-brand-orange text-sm font-medium">
            <ShieldCheck size={16} /> Authorized staff only
          </div>

          <div className="relative mb-4">
            <Mail size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-300" />
            <input type="email" placeholder="Admin email" value={email} required
              onChange={e => setEmail(e.target.value)} className="input-field pl-11" />
          </div>
          <div className="relative mb-4">
            <Lock size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-300" />
            <input type="password" placeholder="Admin password" value={password} required
              onChange={e => setPassword(e.target.value)} className="input-field pl-11" />
          </div>

          {error && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl p-3 text-red-700 text-sm mb-4">
              <AlertCircle size={16} className="mt-0.5" /> {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
            {loading ? 'Verifying...' : 'Enter Dashboard'}
          </button>

          <p className="text-xs text-brand-brown-light mt-4 text-center leading-relaxed">
            Demo credentials (from <code>.env.example</code>): <code>admin@dharmachef.test</code> / <code>Admin@123</code>
          </p>
          <p className="text-xs text-center mt-3">
            <Link to="/" className="text-brand-orange hover:underline">← Back to store</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
