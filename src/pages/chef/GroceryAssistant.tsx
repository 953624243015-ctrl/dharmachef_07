import React, { useState } from 'react'
import { ShoppingCart, Plus, X, Check, Copy, Trash2, Download } from 'lucide-react'
import type { ShoppingItem } from '../../types'
import { useApp } from '../../context/AppContext'

const CATEGORIES = ['Vegetables', 'Dairy', 'Spices', 'Grains', 'Protein', 'Condiments', 'Others']

const MOCK_MISSING: Omit<ShoppingItem, 'id' | 'checked'>[] = [
  { name: 'Coriander', quantity: '1', unit: 'bunch', category: 'Vegetables' },
  { name: 'Ginger', quantity: '100g', unit: '', category: 'Vegetables' },
  { name: 'Garlic', quantity: '1', unit: 'head', category: 'Vegetables' },
  { name: 'Garam Masala', quantity: '50g', unit: '', category: 'Spices' },
  { name: 'Turmeric', quantity: '50g', unit: '', category: 'Spices' },
  { name: 'Coconut Oil', quantity: '500ml', unit: '', category: 'Condiments' },
]

export default function GroceryAssistant() {
  const [items, setItems] = useState<ShoppingItem[]>(
    MOCK_MISSING.map((item, i) => ({ ...item, id: String(i + 1), checked: false }))
  )
  const [newItem, setNewItem] = useState({ name: '', quantity: '', unit: '', category: 'Others' })
  const [copied, setCopied] = useState(false)
  const [allAdded, setAllAdded] = useState(false)

  const toggleCheck = (id: string) =>
    setItems(prev => prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item))

  const removeItem = (id: string) =>
    setItems(prev => prev.filter(item => item.id !== id))

  const addItem = () => {
    if (!newItem.name.trim()) return
    setItems(prev => [...prev, {
      id: Date.now().toString(),
      name: newItem.name,
      quantity: newItem.quantity || '1',
      unit: newItem.unit,
      category: newItem.category,
      checked: false,
    }])
    setNewItem({ name: '', quantity: '', unit: '', category: 'Others' })
  }

  const copyList = () => {
    const text = items.map(i => `${i.checked ? '✓' : '○'} ${i.name} - ${i.quantity} ${i.unit}`).join('\n')
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleAddAll = () => {
    setAllAdded(true)
    setTimeout(() => setAllAdded(false), 2000)
  }

  const clearChecked = () => setItems(prev => prev.filter(item => !item.checked))

  const grouped = CATEGORIES.reduce((acc, cat) => {
    const catItems = items.filter(i => i.category === cat)
    if (catItems.length > 0) acc[cat] = catItems
    return acc
  }, {} as Record<string, ShoppingItem[]>)

  const checkedCount = items.filter(i => i.checked).length

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 bg-orange-100 text-brand-orange px-4 py-2 rounded-full text-sm font-medium mb-4">
          <ShoppingCart size={16} /> Grocery Assistant
        </div>
        <h1 className="section-title">🛒 Shopping List</h1>
        <p className="section-subtitle">AI-detected missing ingredients for your recipes</p>
      </div>

      {/* Summary */}
      <div className="card p-5 mb-6">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-bold text-brand-brown">Missing Ingredients</h3>
            <p className="text-sm text-brand-brown-light">{items.length - checkedCount} remaining • {checkedCount} checked</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleAddAll}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${allAdded ? 'bg-green-500 text-white' : 'bg-brand-orange text-white hover:bg-brand-orange-dark'}`}
            >
              <ShoppingCart size={15} />
              {allAdded ? '✓ Added!' : 'Add All to List'}
            </button>
          </div>
        </div>
        {/* Progress bar */}
        <div className="h-2 bg-orange-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-brand-orange to-brand-gold transition-all duration-500"
            style={{ width: items.length ? `${(checkedCount / items.length) * 100}%` : '0%' }}
          />
        </div>
      </div>

      {/* Action bar */}
      <div className="flex gap-2 mb-6">
        <button onClick={copyList} className="flex items-center gap-2 px-4 py-2 bg-white border border-orange-200 text-brand-brown text-sm font-medium rounded-xl hover:border-brand-orange transition-colors">
          <Copy size={14} /> {copied ? '✓ Copied!' : 'Copy List'}
        </button>
        {checkedCount > 0 && (
          <button onClick={clearChecked} className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-200 text-red-600 text-sm font-medium rounded-xl hover:bg-red-100 transition-colors">
            <Trash2 size={14} /> Remove Checked ({checkedCount})
          </button>
        )}
      </div>

      {/* Grouped Items */}
      <div className="space-y-5 mb-8">
        {Object.entries(grouped).map(([cat, catItems]) => (
          <div key={cat} className="card overflow-hidden">
            <div className="px-5 py-3 bg-orange-50 border-b border-orange-100">
              <h4 className="font-semibold text-brand-brown text-sm">{cat}</h4>
            </div>
            <div className="divide-y divide-orange-50">
              {catItems.map(item => (
                <div
                  key={item.id}
                  className={`flex items-center gap-3 px-5 py-3 transition-colors hover:bg-orange-50 ${item.checked ? 'opacity-50' : ''}`}
                >
                  <button
                    onClick={() => toggleCheck(item.id)}
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                      item.checked
                        ? 'bg-green-500 border-green-500 text-white'
                        : 'border-orange-300 hover:border-green-500'
                    }`}
                  >
                    {item.checked && <Check size={12} />}
                  </button>
                  <span className={`flex-1 text-sm font-medium ${item.checked ? 'line-through text-brand-brown-light' : 'text-brand-brown'}`}>
                    {item.name}
                  </span>
                  <span className="text-sm text-brand-brown-light">{item.quantity} {item.unit}</span>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="w-7 h-7 flex items-center justify-center text-brand-brown-light hover:text-red-500 transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Add Item */}
      <div className="card p-5">
        <h3 className="font-bold text-brand-brown mb-4">+ Add Custom Item</h3>
        <div className="grid sm:grid-cols-4 gap-2 mb-3">
          <input
            type="text"
            placeholder="Item name"
            value={newItem.name}
            onChange={e => setNewItem(p => ({ ...p, name: e.target.value }))}
            className="input-field sm:col-span-1"
          />
          <input
            type="text"
            placeholder="Qty"
            value={newItem.quantity}
            onChange={e => setNewItem(p => ({ ...p, quantity: e.target.value }))}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Unit"
            value={newItem.unit}
            onChange={e => setNewItem(p => ({ ...p, unit: e.target.value }))}
            className="input-field"
          />
          <select
            value={newItem.category}
            onChange={e => setNewItem(p => ({ ...p, category: e.target.value }))}
            className="input-field"
          >
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <button
          onClick={addItem}
          disabled={!newItem.name.trim()}
          className="btn-primary w-full py-3 disabled:opacity-50"
        >
          <Plus size={18} /> Add to List
        </button>
      </div>

      {/* Disclaimer */}
      <p className="text-xs text-brand-brown-light text-center mt-6">
        🛒 Grocery integration coming soon. Add your preferred grocery app for one-tap ordering.
      </p>
    </div>
  )
}
