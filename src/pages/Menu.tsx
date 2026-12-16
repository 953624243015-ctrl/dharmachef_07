import React, { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal } from 'lucide-react'
import { apiCategories, apiFoods, ApiError } from '../services/api'
import FoodCard from '../components/ui/FoodCard'
import type { Category, FoodItem } from '../types'
import clsx from 'clsx'

type VegFilter = '' | '1' | '0'

export default function Menu() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [input, setInput] = useState(searchParams.get('search') || '')
  const category = searchParams.get('category') || 'all'
  const veg: VegFilter = searchParams.get('veg') === '1' ? '1' : searchParams.get('veg') === '0' ? '0' : ''

  const [categories, setCategories] = useState<Category[] | null>(null)
  const [foods, setFoods] = useState<FoodItem[] | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const applyParam = useCallback((key: string, value: string) => {
    const next = new URLSearchParams(searchParams)
    if (!value || (key === 'category' && value === 'all')) next.delete(key)
    else next.set(key, value)
    setSearchParams(next, { replace: true })
  }, [searchParams, setSearchParams])

  useEffect(() => {
    const t = setTimeout(() => {
      const target = input.trim()
      if ((searchParams.get('search') || '') === target) return
      applyParam('search', target)
    }, 400)
    return () => clearTimeout(t)
  }, [input, searchParams, applyParam])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    ;(async () => {
      try {
        const [cats, list] = await Promise.all([
          categories ? Promise.resolve(categories) : apiCategories(),
          apiFoods({ search: searchParams.get('search') || undefined, category, veg: veg || undefined }),
        ])
        if (cancelled) return
        setCategories(cats)
        setFoods(list)
      } catch (e) {
        if (!cancelled) setError(e instanceof ApiError ? e.message : 'Could not load the menu.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.toString(), category, veg])

  const catsForPills = categories ?? []

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 bg-orange-100 text-brand-orange px-4 py-2 rounded-full text-sm font-medium mb-4">
          <SlidersHorizontal size={16} /> Dharma Kitchen Menu
        </div>
        <h1 className="section-title">Browse & Order Food</h1>
        <p className="section-subtitle">Search by name or category — demo restaurant listings</p>
      </div>

      {/* Search + filters */}
      <div className="card p-4 mb-6">
        <div className="flex gap-2 mb-4">
          <div className="flex-1 relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-300" />
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Search dishes — try 'biriyani', 'paneer', 'momos'..."
              className="input-field pl-11"
            />
          </div>
        </div>

        <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-hide">
          <button
            onClick={() => applyParam('category', 'all')}
            className={clsx(
              'flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium border transition-all',
              category === 'all' ? 'bg-brand-orange text-white border-brand-orange' : 'bg-white text-brand-brown border-orange-200 hover:border-brand-orange'
            )}
          >
            All
          </button>
          {catsForPills.map(c => (
            <button
              key={c.id}
              onClick={() => applyParam('category', c.id)}
              className={clsx(
                'flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium border transition-all',
                category === c.id ? 'bg-brand-orange text-white border-brand-orange' : 'bg-white text-brand-brown border-orange-200 hover:border-brand-orange'
              )}
            >
              {c.emoji} {c.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 mt-3 text-sm">
          <span className="text-brand-brown-light">Filter:</span>
          {([['', 'All'], ['1', 'Veg only'], ['0', 'Non-veg']] as [VegFilter, string][]).map(([v, label]) => (
            <button
              key={label}
              onClick={() => applyParam('veg', v)}
              className={clsx(
                'px-3 py-1 rounded-full border text-xs font-medium transition-all',
                veg === v ? 'bg-brand-brown text-white border-brand-brown' : 'bg-white text-brand-brown border-orange-200 hover:border-brand-orange'
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* States */}
      {error && (
        <div className="card p-8 text-center">
          <p className="text-red-500 font-medium mb-2">{error}</p>
          <p className="text-brand-brown-light text-sm">Start the backend (<code>npm run server</code>) and reload this page.</p>
        </div>
      )}
      {loading && !error && <p className="text-center text-brand-brown-light text-sm py-8">Loading dishes...</p>}
      {!loading && !error && (
        <>
          <p className="text-sm text-brand-brown-light mb-4">{foods?.length ?? 0} dishes found</p>
          {(foods ?? []).length === 0 ? (
            <div className="card p-12 text-center">
              <div className="text-5xl mb-3">🍽</div>
              <h3 className="font-display font-bold text-brand-brown mb-1">No dishes match your filters</h3>
              <p className="text-brand-brown-light text-sm">Try clearing the search or picking another category.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {(foods ?? []).map(f => <FoodCard key={f.id} food={f} />)}
            </div>
          )}
        </>
      )}
    </div>
  )
}
