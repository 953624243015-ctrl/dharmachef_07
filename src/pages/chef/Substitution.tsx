import React, { useState } from 'react'
import { Search, RefreshCw, ArrowRight } from 'lucide-react'
import { getIngredientSubstitutes } from '../../services/recipeAI'
import LoadingSpinner from '../../components/ui/LoadingSpinner'

const COMMON_INGREDIENTS = [
  'Butter', 'Milk', 'Cream', 'Onion', 'Green Chilli', 'Tomato',
  'Ghee', 'Yogurt', 'Eggs', 'Garlic', 'Ginger', 'Coconut',
]

interface Substitute {
  name: string
  quantity: string
  note: string
  tasteEffect: string
}

export default function Substitution() {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<Substitute[] | null>(null)
  const [searched, setSearched] = useState('')

  const handleSearch = async (ingredient?: string) => {
    const term = ingredient || query.trim()
    if (!term) return
    setLoading(true)
    setResults(null)
    setSearched(term)
    const subs = await getIngredientSubstitutes(term)
    setResults(subs)
    setLoading(false)
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 bg-orange-100 text-brand-orange px-4 py-2 rounded-full text-sm font-medium mb-4">
          🔄 Smart Ingredient Substitution
        </div>
        <h1 className="section-title">Missing an Ingredient?</h1>
        <p className="section-subtitle">Dharma Chef will suggest the best substitutes so you never have to pause cooking</p>
      </div>

      {/* Search */}
      <div className="card p-6 mb-6">
        <div className="flex gap-2 mb-4">
          <div className="flex-1 relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-300" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              placeholder="Enter ingredient (e.g., Butter, Cream...)"
              className="input-field pl-11"
            />
          </div>
          <button onClick={() => handleSearch()} className="btn-primary px-5">
            <Search size={18} />
          </button>
        </div>

        <div>
          <p className="text-xs text-brand-brown-light mb-2 font-medium">Common searches:</p>
          <div className="flex flex-wrap gap-2">
            {COMMON_INGREDIENTS.map(ing => (
              <button
                key={ing}
                onClick={() => { setQuery(ing); handleSearch(ing) }}
                className="px-3 py-1.5 bg-orange-50 text-brand-brown text-xs rounded-full border border-orange-100 hover:border-brand-orange hover:text-brand-orange transition-colors"
              >
                {ing}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading && <LoadingSpinner size="md" message="Finding substitutes..." className="py-10" />}

      {/* Results */}
      {results && !loading && (
        <div className="animate-slide-up">
          <h2 className="font-display font-bold text-brand-brown text-xl mb-4">
            Substitutes for <span className="text-brand-orange">{searched}</span>
          </h2>
          <div className="space-y-4">
            {results.map((sub, i) => (
              <div key={i} className="card p-5">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-brand-orange text-white rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0">
                    {i + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-brand-brown text-lg">{sub.name}</h3>
                      <ArrowRight size={14} className="text-brand-orange" />
                      <span className="text-brand-orange font-medium text-sm">{sub.quantity}</span>
                    </div>
                    <p className="text-brand-brown-light text-sm mb-2">{sub.note}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-brand-brown-light">Taste effect:</span>
                      <span className="tag text-xs">{sub.tasteEffect}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-orange-50 rounded-2xl border border-orange-100">
            <p className="text-sm text-brand-brown-light">
              💡 <strong className="text-brand-brown">Pro tip:</strong> You can replace <strong className="text-brand-orange">{searched}</strong> with{' '}
              <strong className="text-brand-brown">{results[0]?.name}</strong> in most Indian recipes.{' '}
              {results[0]?.tasteEffect && `This may result in: ${results[0].tasteEffect}.`}
            </p>
          </div>
        </div>
      )}

      {!results && !loading && (
        <div className="text-center py-12">
          <div className="text-5xl mb-3 animate-float">🔄</div>
          <p className="text-brand-brown-light">Search for any ingredient to see smart substitutes.</p>
        </div>
      )}
    </div>
  )
}
