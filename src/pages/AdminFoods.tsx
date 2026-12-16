import React, { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2, ArrowLeft, LogOut, RefreshCw, Utensils } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { apiAdminCreateFood, apiAdminDeleteFood, apiAdminFoods, apiAdminUpdateFood, apiCategories } from '../services/api'
import { ApiError } from '../services/api'
import type { Category, FoodItem } from '../types'
import clsx from 'clsx'

type Draft = {
  id?: string
  name: string
  description: string
  price: string
  category: string
  veg: boolean
  available: boolean
  prepTime: string
  image: string
}

const EMPTY: Draft = { name: '', description: '', price: '', category: 'south-indian', veg: true, available: true, prepTime: '15', image: '' }

export default function AdminFoods() {
  const { adminLogout } = useApp()
  const [foods, setFoods] = useState<FoodItem[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [draft, setDraft] = useState<Draft | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  const reload = useCallback(async () => {
    try {
      const [f, c] = await Promise.all([apiAdminFoods(), apiCategories()])
      setFoods(f)
      setCategories(c)
      setError('')
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not load menu items.')
    }
  }, [])

  useEffect(() => { void reload() }, [reload])

  const flash = (msg: string) => { setNotice(msg); setTimeout(() => setNotice(''), 2500) }

  const startEdit = (f: FoodItem) => setDraft({
    id: f.id, name: f.name, description: f.description, price: String(f.price),
    category: f.category, veg: f.veg, available: f.available !== false,
    prepTime: String(f.prepTime ?? 15), image: f.image ?? '',
  })

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!draft) return
    setError('')
    const payload = {
      name: draft.name,
      description: draft.description,
      price: Number(draft.price),
      category: draft.category,
      veg: draft.veg,
      available: draft.available,
      prepTime: Number(draft.prepTime),
      image: draft.image,
    }
    setBusy(true)
    try {
      if (draft.id) await apiAdminUpdateFood(draft.id, payload)
      else await apiAdminCreateFood(payload)
      setDraft(null)
      await reload()
      flash(draft.id ? 'Menu item updated.' : 'Menu item created.')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Save failed.')
    } finally {
      setBusy(false)
    }
  }

  const remove = async (f: FoodItem) => {
    if (!window.confirm(`Delete "${f.name}" from the menu? This cannot be undone.`)) return
    setBusy(true)
    try {
      await apiAdminDeleteFood(f.id)
      await reload()
      flash('Menu item deleted.')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Delete failed.')
    } finally {
      setBusy(false)
    }
  }

  const toggleAvailability = async (f: FoodItem) => {
    setBusy(true)
    try {
      await apiAdminUpdateFood(f.id, { available: !(f.available !== false) })
      await reload()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Update failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen bg-brand-cream">
      <header className="bg-brand-brown text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-display font-bold">Menu Management</h1>
            <p className="text-orange-200 text-sm">Add, edit, delete dishes and toggle availability</p>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/admin" className="bg-white/10 border border-white/30 px-4 py-2 rounded-xl text-sm font-medium hover:bg-white/20 flex items-center gap-2">
              <ArrowLeft size={15} /> Orders Dashboard
            </Link>
            <button onClick={adminLogout} className="bg-white/10 border border-white/30 px-4 py-2 rounded-xl text-sm font-medium hover:bg-white/20 flex items-center gap-2">
              <LogOut size={15} /> Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <p className="text-sm text-brand-brown-light"><Utensils size={14} className="inline mr-1 text-brand-orange" />{foods.length} items · demo dataset</p>
          <div className="flex gap-2">
            <button onClick={() => void reload()} className="btn-secondary text-sm py-2 px-4"><RefreshCw size={14} /> Refresh</button>
            <button onClick={() => setDraft({ ...EMPTY })} className="btn-primary text-sm py-2 px-4"><Plus size={14} /> Add Food Item</button>
          </div>
        </div>

        {error && <p className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-2 text-sm mb-4">{error}</p>}
        {notice && <p className="bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-2 text-sm mb-4">{notice}</p>}

        {draft && (
          <form onSubmit={submit} className="card p-5 mb-6">
            <h3 className="font-display font-bold text-brand-brown text-lg mb-4">
              {draft.id ? `Edit: ${draft.name}` : 'New food item'}
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <input value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} className="input-field" placeholder="Dish name" required />
              <input value={draft.price} onChange={e => setDraft({ ...draft, price: e.target.value })} className="input-field" placeholder="Price (₹)" type="number" min="1" step="1" required />
              <select value={draft.category} onChange={e => setDraft({ ...draft, category: e.target.value })} className="input-field" required>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <input value={draft.prepTime} onChange={e => setDraft({ ...draft, prepTime: e.target.value })} className="input-field" type="number" min="1" placeholder="Prep time (min)" />
              <input value={draft.image} onChange={e => setDraft({ ...draft, image: e.target.value })} className="input-field" placeholder="Image URL (optional)" />
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-sm text-brand-brown">
                  <input type="checkbox" checked={draft.veg} onChange={e => setDraft({ ...draft, veg: e.target.checked })} className="accent-brand-orange" /> Veg
                </label>
                <label className="flex items-center gap-2 text-sm text-brand-brown">
                  <input type="checkbox" checked={draft.available} onChange={e => setDraft({ ...draft, available: e.target.checked })} className="accent-brand-orange" /> Available
                </label>
              </div>
              <textarea value={draft.description} onChange={e => setDraft({ ...draft, description: e.target.value })} className="input-field sm:col-span-2 lg:col-span-3" rows={2} placeholder="Description" />
            </div>
            <div className="flex gap-2 mt-4">
              <button type="submit" disabled={busy} className="btn-primary text-sm">{busy ? 'Saving...' : draft.id ? 'Save changes' : 'Create item'}</button>
              <button type="button" onClick={() => setDraft(null)} className="btn-secondary text-sm">Cancel</button>
            </div>
          </form>
        )}

        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wider text-brand-brown-light border-b border-orange-100">
                <th className="px-4 py-3">Dish</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Veg</th>
                <th className="px-4 py-3">Available</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {foods.map(f => (
                <tr key={f.id} className="border-b border-orange-50">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-brand-brown">{f.name}</p>
                    <p className="text-xs text-brand-brown-light line-clamp-1 max-w-xs">{f.description}</p>
                  </td>
                  <td className="px-4 py-3 text-brand-brown-light">
                    {categories.find(c => c.id === f.category)?.name ?? f.category}
                  </td>
                  <td className="px-4 py-3 font-semibold text-brand-orange">₹{f.price}</td>
                  <td className="px-4 py-3">
                    <span className={clsx('text-[11px] px-2 py-0.5 rounded-full font-semibold', f.veg ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700')}>
                      {f.veg ? 'Veg' : 'Non-veg'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleAvailability(f)} disabled={busy}
                      className={clsx('text-[11px] px-2.5 py-1 rounded-full font-semibold transition-colors',
                        f.available !== false ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-200 text-gray-600 hover:bg-gray-300')}>
                      {f.available !== false ? '✓ In stock' : 'Sold out'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button onClick={() => startEdit(f)} className="p-2 text-brand-orange hover:bg-orange-50 rounded-lg" title="Edit"><Pencil size={15} /></button>
                    <button onClick={() => remove(f)} disabled={busy} className="p-2 text-red-500 hover:bg-red-50 rounded-lg" title="Delete"><Trash2 size={15} /></button>
                  </td>
                </tr>
              ))}
              {foods.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-brand-brown-light">No menu items yet — add the first one.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}
