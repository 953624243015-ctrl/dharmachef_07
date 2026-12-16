import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  Clock, Flame, Users, BookmarkPlus, Share2,
  ChevronDown, ChevronUp, AlertTriangle, ArrowLeft, Calendar, Mic
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { MOCK_RECIPES } from '../../services/recipeAI'
import { speak, getWelcomeScript } from '../../services/ttsService'
import type { Recipe } from '../../types'
import NutritionBadge from '../../components/ui/NutritionBadge'
import RecipeCard from '../../components/ui/RecipeCard'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import EmptyState from '../../components/ui/EmptyState'
import clsx from 'clsx'

export default function RecipeDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { saveRecipe, unsaveRecipe, isRecipeSaved, voiceLanguage, setCurrentRecipe } = useApp()

  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const [loading, setLoading] = useState(true)
  const [expandedStep, setExpandedStep] = useState<number | null>(null)
  const [showAllIngredients, setShowAllIngredients] = useState(false)
  const [addedToMealPlan, setAddedToMealPlan] = useState(false)

  useEffect(() => {
    // Find recipe by id prefix match (generated IDs have timestamp suffix)
    const found = MOCK_RECIPES.find(r => r.id === id || (id && id.startsWith(r.id)))
    setTimeout(() => {
      setRecipe(found || null)
      setLoading(false)
    }, 300)
  }, [id])

  const saved = recipe ? isRecipeSaved(recipe.id) : false

  const handleSave = () => {
    if (!recipe) return
    saved ? unsaveRecipe(recipe.id) : saveRecipe(recipe)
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

  const handleShare = () => {
    if (recipe && navigator.share) {
      navigator.share({ title: recipe.name, text: recipe.description, url: window.location.href })
    } else {
      navigator.clipboard.writeText(window.location.href)
    }
  }

  const handleAddToMealPlan = () => {
    setAddedToMealPlan(true)
    setTimeout(() => setAddedToMealPlan(false), 2000)
  }

  const relatedRecipes = MOCK_RECIPES.filter(r => r.id !== recipe?.id).slice(0, 3)

  if (loading) return <LoadingSpinner size="lg" message="Loading recipe..." className="py-32" />

  if (!recipe) {
    return (
      <EmptyState
        icon="🍳"
        title="Recipe not found"
        description="This recipe doesn't exist or may have been removed."
        action={<Link to="/recipes" className="btn-primary">Browse Recipes</Link>}
      />
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Back navigation */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-brand-brown-light hover:text-brand-orange text-sm font-medium mb-6 transition-colors"
      >
        <ArrowLeft size={16} /> Back
      </button>

      {/* Hero Image */}
      <div className="relative h-64 sm:h-96 rounded-3xl overflow-hidden mb-8 shadow-card-hover">
        {recipe.image ? (
          <img
            src={recipe.image}
            alt={recipe.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-orange-300 to-red-400 flex items-center justify-center text-9xl">
            🍛
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Overlaid info */}
        <div className="absolute bottom-6 left-6 right-6 text-white">
          <div className="flex items-center gap-2 mb-2">
            <span className={clsx(
              'px-3 py-1 rounded-full text-xs font-bold',
              recipe.difficulty === 'Easy' ? 'bg-green-500' :
              recipe.difficulty === 'Medium' ? 'bg-brand-orange' : 'bg-red-500'
            )}>
              {recipe.difficulty}
            </span>
            {recipe.region && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/20 backdrop-blur-sm">
                📍 {recipe.region}
              </span>
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl font-display font-bold drop-shadow-lg">
            {recipe.name}
          </h1>
          {recipe.nameTamil && (
            <p className="text-orange-200 mt-1">{recipe.nameTamil}</p>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Description */}
          <p className="text-brand-brown-light text-lg leading-relaxed">{recipe.description}</p>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 bg-orange-50 rounded-2xl">
            {[
              { icon: '⏱', label: 'Prep Time', value: `${recipe.prepTime} min` },
              { icon: '🔥', label: 'Cook Time', value: `${recipe.cookTime} min` },
              { icon: '🍽', label: 'Serves', value: `${recipe.servings} people` },
              { icon: '💪', label: 'Protein', value: `${recipe.nutrition.protein}g` },
            ].map(({ icon, label, value }) => (
              <div key={label} className="text-center">
                <div className="text-2xl mb-1">{icon}</div>
                <div className="font-bold text-brand-brown text-sm">{value}</div>
                <div className="text-xs text-brand-brown-light">{label}</div>
              </div>
            ))}
          </div>

          {/* Allergen warning */}
          {recipe.allergens.length > 0 && (
            <div className="flex items-start gap-2 bg-yellow-50 border border-yellow-200 rounded-xl p-3 text-sm">
              <AlertTriangle size={16} className="text-yellow-600 mt-0.5 flex-shrink-0" />
              <span className="text-yellow-800">
                <strong>Contains allergens:</strong> {recipe.allergens.join(', ')}
              </span>
            </div>
          )}

          {/* Ingredients */}
          <div>
            <h2 className="text-2xl font-display font-bold text-brand-brown mb-4">🛒 Ingredients</h2>
            <div className="grid sm:grid-cols-2 gap-2">
              {(showAllIngredients ? recipe.ingredients : recipe.ingredients.slice(0, 8)).map((ing, i) => (
                <div key={i} className="flex items-center justify-between py-2.5 px-4 bg-orange-50 rounded-xl">
                  <span className="text-brand-brown text-sm font-medium flex items-center gap-2">
                    {ing.optional && <span className="text-xs text-brand-brown-light">(opt)</span>}
                    {ing.name}
                  </span>
                  <span className="text-brand-brown-light text-sm">{ing.quantity} {ing.unit || ''}</span>
                </div>
              ))}
            </div>
            {recipe.ingredients.length > 8 && (
              <button
                onClick={() => setShowAllIngredients(!showAllIngredients)}
                className="flex items-center gap-1 text-brand-orange text-sm font-medium mt-3 hover:underline"
              >
                {showAllIngredients
                  ? <><ChevronUp size={16} /> Show less</>
                  : <><ChevronDown size={16} /> Show all {recipe.ingredients.length} ingredients</>}
              </button>
            )}
          </div>

          {/* Steps */}
          <div>
            <h2 className="text-2xl font-display font-bold text-brand-brown mb-4">👨‍🍳 Instructions</h2>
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
                    <p className="text-brand-brown text-sm font-medium flex-1 leading-relaxed">{step.instruction}</p>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {step.timer && (
                        <span className="flex items-center gap-1 text-xs text-brand-orange bg-orange-50 px-2 py-1 rounded-full">
                          <Clock size={11} />
                          {Math.floor(step.timer / 60)}:{String(step.timer % 60).padStart(2, '0')}
                        </span>
                      )}
                      {expandedStep === step.stepNumber
                        ? <ChevronUp size={16} className="text-brand-brown-light" />
                        : <ChevronDown size={16} className="text-brand-brown-light" />}
                    </div>
                  </button>
                  {expandedStep === step.stepNumber && (
                    <div className="px-4 pb-4 border-t border-orange-50 pt-3">
                      <p className="text-brand-orange text-sm italic mb-2">
                        🗣 Tamil: "{step.instructionTamil}"
                      </p>
                      {step.tip && (
                        <p className="text-sm bg-yellow-50 border border-yellow-200 rounded-lg px-3 py-2 text-yellow-800">
                          💡 {step.tip}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Nutrition */}
          <NutritionBadge nutrition={recipe.nutrition} />

          {/* Utensils */}
          <div>
            <h2 className="text-2xl font-display font-bold text-brand-brown mb-4">🍴 Utensils Needed</h2>
            <div className="flex flex-wrap gap-2">
              {recipe.utensils.map(u => (
                <span key={u} className="px-4 py-2 bg-white border border-orange-200 text-brand-brown text-sm rounded-xl font-medium">
                  {u}
                </span>
              ))}
            </div>
          </div>

          {/* Tips */}
          {recipe.tips.length > 0 && (
            <div className="p-5 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl border border-yellow-200">
              <h3 className="font-bold text-brand-brown mb-3 text-lg">💡 Chef's Tips</h3>
              <ul className="space-y-2">
                {recipe.tips.map((tip, i) => (
                  <li key={i} className="text-sm text-brand-brown-light flex items-start gap-2">
                    <span className="text-brand-orange mt-0.5 flex-shrink-0">•</span> {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Action Buttons */}
          <div className="card p-5 space-y-3 sticky top-24">
            <button onClick={handleStartCooking} className="btn-primary w-full py-3.5 text-base">
              🍳 Start Cooking
            </button>
            <button onClick={handleVoiceListen} className="btn-secondary w-full py-3 text-sm">
              <Mic size={16} /> 🔊 Listen in Tamil
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleSave}
                className={clsx(
                  'flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-semibold text-sm border-2 transition-all',
                  saved
                    ? 'bg-brand-orange border-brand-orange text-white'
                    : 'border-orange-200 text-brand-brown hover:border-brand-orange'
                )}
              >
                <BookmarkPlus size={15} /> {saved ? 'Saved' : 'Save'}
              </button>
              <button
                onClick={handleShare}
                className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-semibold text-sm border-2 border-orange-200 text-brand-brown hover:border-brand-orange transition-all"
              >
                <Share2 size={15} /> Share
              </button>
            </div>
            <button
              onClick={handleAddToMealPlan}
              className={clsx(
                'w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-sm border-2 transition-all',
                addedToMealPlan
                  ? 'bg-green-500 border-green-500 text-white'
                  : 'border-orange-200 text-brand-brown hover:border-brand-orange'
              )}
            >
              <Calendar size={15} />
              {addedToMealPlan ? '✓ Added to Plan!' : 'Add to Meal Plan'}
            </button>

            {/* Quick stats */}
            <div className="pt-3 border-t border-orange-100">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <div className="text-lg font-bold text-brand-orange">{recipe.nutrition.calories}</div>
                  <div className="text-xs text-brand-brown-light">kcal</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-blue-500">{recipe.nutrition.protein}g</div>
                  <div className="text-xs text-brand-brown-light">protein</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-green-500">{recipe.nutrition.fiber}g</div>
                  <div className="text-xs text-brand-brown-light">fiber</div>
                </div>
              </div>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-1.5 pt-2">
              {recipe.tags.map(tag => (
                <span key={tag} className="tag text-xs capitalize">#{tag}</span>
              ))}
            </div>
          </div>

          {/* Grocery link */}
          <Link
            to="/grocery"
            className="flex items-center justify-between p-4 bg-white rounded-2xl border border-orange-100 hover:border-brand-orange transition-colors group"
          >
            <div>
              <p className="font-semibold text-brand-brown text-sm group-hover:text-brand-orange transition-colors">
                🛒 Missing ingredients?
              </p>
              <p className="text-xs text-brand-brown-light">Generate shopping list</p>
            </div>
            <ChevronDown size={18} className="-rotate-90 text-brand-orange" />
          </Link>

          {/* Substitution link */}
          <Link
            to="/substitution"
            className="flex items-center justify-between p-4 bg-white rounded-2xl border border-orange-100 hover:border-brand-orange transition-colors group"
          >
            <div>
              <p className="font-semibold text-brand-brown text-sm group-hover:text-brand-orange transition-colors">
                🔄 Need a substitute?
              </p>
              <p className="text-xs text-brand-brown-light">Find ingredient replacements</p>
            </div>
            <ChevronDown size={18} className="-rotate-90 text-brand-orange" />
          </Link>
        </div>
      </div>

      {/* Related Recipes */}
      {relatedRecipes.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl font-display font-bold text-brand-brown mb-6">You Might Also Like</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedRecipes.map(r => (
              <RecipeCard key={r.id} recipe={r} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
