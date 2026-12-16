import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, Bike, ClipboardList, CookingPot, PackageCheck, ArrowRight } from 'lucide-react'
import { apiCategories, apiFoods, ApiError } from '../services/api'
import FoodCard from '../components/ui/FoodCard'
import type { Category, FoodItem } from '../types'

const STEPS = [
  { icon: <ClipboardList size={22} />, title: '1. Place your order', desc: 'Browse the menu, add dishes to your cart and check out with your delivery address.' },
  { icon: <CookingPot size={22} />, title: '2. Restaurant confirms & cooks', desc: 'Dharma Kitchen accepts your order and starts preparing it — every step is timestamped.' },
  { icon: <Bike size={22} />, title: '3. Track to your door', desc: 'Follow the live status timeline: preparing, ready, out for delivery, delivered.' },
]

export default function Home() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [categories, setCategories] = useState<Category[] | null>(null)
  const [featured, setFeatured] = useState<FoodItem[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const [cats, foods] = await Promise.all([apiCategories(), apiFoods()])
        if (cancelled) return
        setCategories(cats)
        setFeatured(foods.slice(0, 6))
      } catch (e) {
        if (!cancelled) setError(e instanceof ApiError ? e.message : 'Could not load the menu.')
      }
    })()
    return () => { cancelled = true }
  }, [])

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault()
    navigate(query.trim() ? `/menu?search=${encodeURIComponent(query.trim())}` : '/menu')
  }

  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="relative min-h-[85vh] flex items-center bg-gradient-to-br from-brand-brown via-brand-brown-light to-orange-900 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-20 -right-20 w-96 h-96 bg-brand-orange/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 -left-20 w-80 h-80 bg-brand-gold/15 rounded-full blur-3xl" />
          {['🍛', '🥘', '🍲', '🌶️', '🧅', '🍅', '🥚', '🌿'].map((emoji, i) => (
            <div key={i} className="absolute text-2xl opacity-20 animate-float"
              style={{ left: `${8 + i * 11}%`, top: `${15 + (i % 3) * 25}%`, animationDelay: `${i * 0.4}s`, animationDuration: `${3 + i * 0.3}s` }}>
              {emoji}
            </div>
          ))}
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-24 relative z-10 w-full">
          <div className="max-w-2xl text-white animate-slide-up">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium mb-6 border border-white/20">
              <Bike size={16} className="text-brand-gold" /> Food Delivery & Order Tracking System
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold leading-tight mb-4">
              Order from{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-gold to-brand-orange-light">Dharma Kitchen</span>
            </h1>
            <p className="text-orange-200 text-lg leading-relaxed mb-8">
              South Indian, North Indian, Chinese, Biriyani and more — delivered with a step-by-step tracking timeline from kitchen to your door.
            </p>

            <form onSubmit={submitSearch} className="bg-white rounded-2xl p-2 shadow-2xl flex flex-col sm:flex-row gap-2 max-w-xl">
              <div className="flex-1 relative">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-300" />
                <input
                  type="text"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search biriyani, dosa, noodles..."
                  className="w-full pl-11 pr-4 py-3.5 text-brand-brown placeholder-orange-300 bg-transparent outline-none text-sm sm:text-base"
                />
              </div>
              <button type="submit" className="btn-primary py-3 px-6 text-sm whitespace-nowrap">
                Find Food
              </button>
            </form>

            <div className="flex flex-wrap gap-3 mt-6">
              <Link to="/menu" className="btn-secondary text-sm py-3 px-5">Browse Full Menu <ArrowRight size={16} /></Link>
              <Link to="/orders" className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/30 px-4 py-2.5 rounded-xl text-white text-sm font-medium transition-all">
                Track My Orders
              </Link>
            </div>
            <p className="text-orange-300 text-xs mt-4">Demo mode: menu data and restaurant dashboard use the bundled demo dataset.</p>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-brand-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="section-title text-center">Order by Category</h2>
          <p className="section-subtitle text-center">Seven kitchens, one delivery timeline</p>
          {error && <p className="text-center text-red-500 text-sm mt-4">{error}</p>}
          {categories === null && !error && <p className="text-center text-brand-brown-light text-sm mt-4">Loading categories...</p>}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4 mt-8">
            {(categories ?? []).map(c => (
              <Link
                key={c.id}
                to={`/menu?category=${c.id}`}
                className="card p-4 text-center hover:-translate-y-1 transition-transform"
              >
                <div className="text-4xl mb-2">{c.emoji}</div>
                <div className="text-sm font-semibold text-brand-brown">{c.name}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured foods */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
            <div>
              <h2 className="section-title">Popular Right Now</h2>
              <p className="section-subtitle">From the Dharma Kitchen demo menu</p>
            </div>
            <Link to="/menu" className="btn-secondary text-sm py-2.5 px-5">See all items</Link>
          </div>
          {featured === null && !error && <p className="text-brand-brown-light text-sm">Loading dishes...</p>}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {(featured ?? []).map(f => <FoodCard key={f.id} food={f} />)}
          </div>
        </div>
      </section>

      {/* How tracking works */}
      <section className="py-16 bg-gradient-to-br from-brand-brown to-brand-brown-light text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl md:text-4xl font-display font-bold text-center mb-3">Every order, fully tracked</h2>
          <p className="text-orange-200 text-center mb-10">Timestamped status timeline — no guessing where your food is.</p>
          <div className="grid md:grid-cols-3 gap-6">
            {STEPS.map(s => (
              <div key={s.title} className="bg-white/10 border border-white/20 rounded-2xl p-6">
                <div className="w-11 h-11 bg-brand-orange rounded-xl flex items-center justify-center mb-4">{s.icon}</div>
                <h3 className="font-semibold mb-2">{s.title}</h3>
                <p className="text-orange-200 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link to="/menu" className="bg-white text-brand-orange font-bold px-8 py-4 rounded-2xl hover:shadow-xl hover:-translate-y-0.5 transition-all text-lg">
              Start an Order
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
