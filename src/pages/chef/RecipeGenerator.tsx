import React, { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import {
  Plus, X, Zap, Clock, BookmarkPlus, Share2,
  Mic, Calendar, ChevronDown, ChevronUp, AlertTriangle
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { generateRecipeFromIngredients } from '../../services/recipeAI'
import { speak, getWelcomeScript } from '../../services/ttsService'
import type { Recipe } from '../../types'
import NutritionBadge from '../../components/ui/NutritionBadge'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import EmptyState from '../../components/ui/EmptyState'
import clsx from 'clsx'

const INGREDIENT_SUGGESTIONS = [
  'Tomato', 'Onion', 'Egg', 'Rice', 'Chicken', 'Potato',
  'Dal', 'Paneer', 'Spinach', 'Garlic', 'Ginger', 'Coconut',
]

export default function RecipeGenerator() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { saveRecipe, isRecipeSaved, voiceLanguage, setCurrentRecipe } = useApp()

  const [inputText, setInputText] = useState(searchParams.get('ingredients') || '')
  const [tags, setTags] = useState<string[]>([])
  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [expandedStep, setExpandedStep] = useState<number | null>(null)
  const [showAllIngredients, setShowAllIngredients] = useState(false)
  const [addedToMealPlan, setAddedToMealPlan] = useState(false)

  // Auto-generate if ingredients are in URL
  useEffect(() => {
    const ing = searchParams.get('ingredients')
    if (ing) {
      const parsed = ing.split(',').map(s => s.trim()).filter(Boolean)
      setTags(parsed)
      setInputText('')
    }
  }, [])

  useEffect(() => {
    if (tags.length > 0 && searchParams.get('ingredients')) {
      handleGenerate()
    }
  }, [tags])

  const addTag = (val?: string) => {
    const text = val || inputText.trim()
    if (!text) return
    const parts = text.split(',').map(s => s.trim()).filter(Boolean)
    setTags(prev => {
      const unique = parts.filter(p => !prev.map(t => t.toLowerCase()).includes(p.toLowerCase()))
      return [...prev, ...unique]
    })
    setInputText('')
  }

  const removeTag = (tag: string) => setTags(prev => prev.filter(t => t !== tag))

  const handleGenerate = async () => {
    if (tags.length === 0) {
      setError('Please add at least one ingredient.')
      return
    }
    setError('')
    setLoading(true)
    setRecipe(null)
    try {
      const result = await generateRecipeFromIngredients({ ingredients: tags })
      setRecipe(result)
    } catch {
      setError('Failed to generate recipe. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleStartCooking = () => {
    if (!recipe) return
    setCurrentRecipe(recipe)
    navigate('/voice-chef')
  }

  const handleVoiceListen = () => {
    if (!recipe) return
    speak({ text: getWelcomeScript(recipe.name, voiceLanguage), language: voiceLanguage })
  }

  const handleSave = () => {
    if (!recipe) return
    isRecipeSaved(recipe.id) ? null : saveRecipe(recipe)
  }

  const handleAddToMealPlan = () => {
    setAddedToMealPlan(true)
    setTimeout(() => setAddedToMealPlan(false), 2000)
  }

  const handleShare = () => {
    if (navigator.share && recipe) {
      navigator.share({ title: recipe.name, text: recipe.description })
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="mb-8 text-center">
        <div className="inline-flex items-center gap-2 bg-orange-100 text-brand-orange px-4 py-2 rounded-full text-sm font-medium mb-4">
          <Zap size={16} /> AI Recipe Generator
        </div>
        <h1 className="section-title">What's in Your Kitchen?</h1>
        <p className="section-subtitle">Add your available ingredients and get an instant recipe</p>
      </div>

      {/* Input Card */}
      <div className="card p-6 mb-8">
        {/* Tag Input */}
        <div className="mb-4">
          <label className="block text-sm font-semibold text-brand-brown mb-2">
            Your Ingredients
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ',') {
                  e.preventDefault()
                  addTag()
                }
              }}
              placeholder="Type an ingredient and press Enter..."
              className="input-field flex-1"
            />
            <button onClick={() => addTag()} className="btn-primary px-4">
              <Plus size={18} />
            </button>
          </div>
          {error && (
            <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
              <AlertTriangle size={14} /> {error}
            </p>
          )}
        </div>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {tags.map(tag => (
              <span
                key={tag}
                className="flex items-center gap-1.5 bg-orange-100 text-brand-orange px-3 py-1.5 rounded-full text-sm font-medium"
              >
                {tag}
                <button onClick={() => removeTag(tag)} className="hover:text-red-500 transition-colors">
                  <X size={14} />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Suggestions */}
        <div className="mb-5">
          <p className="text-xs text-brand-brown-light mb-2 font-medium">Quick Add:</p>
          <div className="flex flex-wrap gap-2">
            {INGREDIENT_SUGGESTIONS.filter(s => !tags.includes(s)).map(s => (
              <button
                key={s}
                onClick={() => addTag(s)}
                className="px-3 py-1 bg-white border border-orange-200 text-brand-brown text-xs rounded-full hover:border-brand-orange hover:text-brand-orange transition-colors"
              >
                + {s}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading || tags.length === 0}
          className="btn-primary w-full py-4 text-base"
        >
          {loading ? (
            <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Generating Recipe...</>
          ) : (
            <><Zap size={20} /> Generate Recipe</>
          )}
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <LoadingSpinner size="lg" message="Dharma Chef AI is crafting your recipe..." className="py-16" />
      )}

      {/* Recipe Result */}
      {recipe && !loading && (
        <div className="animate-slide-up">
          <div className="card overflow-hidden">
            {/* Recipe Hero */}
            <div className="relative h-64 sm:h-80">
              {recipe.image ? (
                <img src={recipe.image} alt={recipe.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-orange-300 to-red-400 flex items-center justify-center text-8xl">🍛</div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <h2 className="text-2xl sm:text-3xl font-display font-bold">{recipe.name}</h2>
                {recipe.nameTamil && <p className="text-orange-200 text-sm mt-1">{recipe.nameTamil}</p>}
              </div>
              {/* Difficulty badge */}
              <div className={clsx(
                'absolute top-4 right-4 px-3 py-1 rounded-full text-sm font-bold',
                recipe.difficulty === 'Easy' ? 'bg-green-500' : recipe.difficulty === 'Medium' ? 'bg-brand-orange' : 'bg-red-500',
                'text-white'
              )}>
                {recipe.difficulty}
              </div>
            </div>

            <div className="p-6">
              {/* Stats Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6 p-4 bg-orange-50 rounded-2xl">
                {[
                  { icon: '⏱', label: 'Prep', value: `${recipe.prepTime} min` },
                  { icon: '🔥', label: 'Cook', value: `${recipe.cookTime} min` },
                  { icon: '🍽', label: 'Serves', value: `${recipe.servings}` },
                  { icon: '💪', label: 'Protein', value: `${recipe.nutrition.protein}g` },
                ].map(({ icon, label, value }) => (
                  <div key={label} className="text-center">
                    <div className="text-2xl mb-1">{icon}</div>
                    <div className="font-bold text-brand-brown">{value}</div>
                    <div className="text-xs text-brand-brown-light">{label}</div>
                  </div>
                ))}
              </div>

              {/* Description */}
              <p className="text-brand-brown-light leading-relaxed mb-6">{recipe.description}</p>

              {/* Allergen warning */}
              {recipe.allergens.length > 0 && (
                <div className="flex items-start gap-2 bg-yellow-50 border border-yellow-200 rounded-xl p-3 mb-6 text-sm">
                  <AlertTriangle size={16} className="text-yellow-600 mt-0.5 flex-shrink-0" />
                  <span className="text-yellow-800">
                    <strong>Allergens:</strong> {recipe.allergens.join(', ')}
                  </span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 mb-8">
                <button onClick={handleStartCooking} className="btn-primary flex-1 sm:flex-none py-3">
                  🍳 Start Cooking
                </button>
                <button onClick={handleVoiceListen} className="btn-secondary py-3 px-4">
                  🔊 Listen in Tamil
                </button>
                <button
                  onClick={handleSave}
                  className={clsx(
                    'flex items-center gap-2 px-4 py-3 rounded-xl font-semibold text-sm border-2 transition-all',
                    isRecipeSaved(recipe.id)
                      ? 'bg-brand-orange border-brand-orange text-white'
                      : 'border-orange-200 text-brand-brown hover:border-brand-orange'
                  )}
                >
                  <BookmarkPlus size={16} />
                  {isRecipeSaved(recipe.id) ? 'Saved!' : 'Save'}
                </button>
                <button onClick={handleShare} className="flex items-center gap-2 px-4 py-3 rounded-xl font-semibold text-sm border-2 border-orange-200 text-brand-brown hover:border-brand-orange transition-all">
                  <Share2 size={16} /> Share
                </button>
                <button
                  onClick={handleAddToMealPlan}
                  className={clsx(
                    'flex items-center gap-2 px-4 py-3 rounded-xl font-semibold text-sm border-2 transition-all',
                    addedToMealPlan
                      ? 'bg-green-500 border-green-500 text-white'
                      : 'border-orange-200 text-brand-brown hover:border-brand-orange'
                  )}
                >
                  <Calendar size={16} />
                  {addedToMealPlan ? '✓ Added!' : 'Add to Meal Plan'}
                </button>
              </div>

              {/* Ingredients */}
              <div className="mb-8">
                <h3 className="text-xl font-display font-bold text-brand-brown mb-4">🛒 Ingredients</h3>
                <div className="grid sm:grid-cols-2 gap-2">
                  {(showAllIngredients ? recipe.ingredients : recipe.ingredients.slice(0, 6)).map((ing, i) => (
                    <div key={i} className="flex items-center justify-between py-2 px-3 bg-orange-50 rounded-xl">
                      <span className="text-brand-brown text-sm font-medium">{ing.name}</span>
                      <span className="text-brand-brown-light text-sm">{ing.quantity} {ing.unit || ''}</span>
                    </div>
                  ))}
                </div>
                {recipe.ingredients.length > 6 && (
                  <button
                    onClick={() => setShowAllIngredients(!showAllIngredients)}
                    className="flex items-center gap-1 text-brand-orange text-sm font-medium mt-3 hover:underline"
                  >
                    {showAllIngredients ? <><ChevronUp size={16} /> Show less</> : <><ChevronDown size={16} /> Show all {recipe.ingredients.length} ingredients</>}
                  </button>
                )}
              </div>

              {/* Steps */}
              <div className="mb-8">
                <h3 className="text-xl font-display font-bold text-brand-brown mb-4">👨‍🍳 Step-by-Step Instructions</h3>
                <div className="space-y-3">
                  {recipe.steps.map(step => (
                    <div
                      key={step.stepNumber}
                      className="border border-orange-100 rounded-2xl overflow-hidden hover:border-brand-orange transition-colors"
                    >
                      <button
                        className="w-full flex items-center gap-4 p-4 text-left"
                        onClick={() => setExpandedStep(expandedStep === step.stepNumber ? null : step.stepNumber)}
                      >
                        <div className="w-9 h-9 bg-brand-orange text-white rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">
                          {step.stepNumber}
                        </div>
                        <p className="text-brand-brown text-sm font-medium flex-1">{step.instruction}</p>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {step.timer && (
                            <span className="flex items-center gap-1 text-xs text-brand-orange bg-orange-50 px-2 py-1 rounded-full">
                              <Clock size={11} /> {Math.floor(step.timer / 60)}:{String(step.timer % 60).padStart(2, '0')}
                            </span>
                          )}
                          {expandedStep === step.stepNumber ? <ChevronUp size={16} className="text-brand-brown-light" /> : <ChevronDown size={16} className="text-brand-brown-light" />}
                        </div>
                      </button>
                      {expandedStep === step.stepNumber && (
                        <div className="px-4 pb-4 ml-13 border-t border-orange-50 pt-3">
                          <div className="ml-13 pl-1">
                            <p className="text-brand-orange text-sm italic mb-2">🗣 Tamil: "{step.instructionTamil}"</p>
                            {step.tip && (
                              <p className="text-sm bg-yellow-50 border border-yellow-200 rounded-lg px-3 py-2 text-yellow-800">
                                💡 Tip: {step.tip}
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Nutrition */}
              <div className="mb-8">
                <NutritionBadge nutrition={recipe.nutrition} />
              </div>

              {/* Utensils */}
              <div className="mb-8">
                <h3 className="text-xl font-display font-bold text-brand-brown mb-4">🍴 Required Utensils</h3>
                <div className="flex flex-wrap gap-2">
                  {recipe.utensils.map(u => (
                    <span key={u} className="px-3 py-1.5 bg-white border border-orange-200 text-brand-brown text-sm rounded-xl">
                      {u}
                    </span>
                  ))}
                </div>
              </div>

              {/* Tips */}
              {recipe.tips.length > 0 && (
                <div className="p-5 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl border border-yellow-200">
                  <h3 className="font-bold text-brand-brown mb-3">💡 Cooking Tips</h3>
                  <ul className="space-y-2">
                    {recipe.tips.map((tip, i) => (
                      <li key={i} className="text-sm text-brand-brown-light flex items-start gap-2">
                        <span className="text-brand-orange mt-0.5">•</span> {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!recipe && !loading && (
        <EmptyState
          icon="🧅"
          title="Add ingredients to get started"
          description="Enter the ingredients you have at home and Dharma Chef will generate the perfect recipe for you."
        />
      )}
    </div>
  )
}
