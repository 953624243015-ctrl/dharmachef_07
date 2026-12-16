import React, { useState } from 'react'
import { Heart, AlertTriangle } from 'lucide-react'
import { MOCK_RECIPES } from '../../services/recipeAI'
import RecipeCard from '../../components/ui/RecipeCard'
import type { HealthGoal } from '../../types'

const GOALS: { id: HealthGoal; label: string; emoji: string; desc: string; color: string }[] = [
  { id: 'high-protein', label: 'High Protein', emoji: '💪', desc: 'Build muscle & strength', color: 'bg-blue-100 text-blue-700 border-blue-200' },
  { id: 'weight-management', label: 'Weight Management', emoji: '⚖️', desc: 'Balanced calorie meals', color: 'bg-purple-100 text-purple-700 border-purple-200' },
  { id: 'low-calorie', label: 'Low Calorie', emoji: '🥗', desc: 'Light & nutritious', color: 'bg-green-100 text-green-700 border-green-200' },
  { id: 'vegetarian', label: 'Vegetarian', emoji: '🌿', desc: 'Plant-based goodness', color: 'bg-green-100 text-green-700 border-green-200' },
  { id: 'vegan', label: 'Vegan', emoji: '🥦', desc: '100% plant-based', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  { id: 'muscle-building', label: 'Muscle Building', emoji: '🏋️', desc: 'High protein & carbs', color: 'bg-orange-100 text-brand-orange border-orange-200' },
  { id: 'healthy-breakfast', label: 'Healthy Breakfast', emoji: '🌅', desc: 'Start your day right', color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  { id: 'healthy-dinner', label: 'Healthy Dinner', emoji: '🌙', desc: 'Light evening meals', color: 'bg-indigo-100 text-indigo-700 border-indigo-200' },
]

const GOAL_RECIPES: Partial<Record<HealthGoal, string[]>> = {
  'high-protein': ['egg-tomato-masala', 'chicken-chettinad', 'dal-tadka'],
  'weight-management': ['dal-tadka', 'masala-dosa', 'palak-paneer'],
  'low-calorie': ['masala-dosa', 'dal-tadka'],
  'vegetarian': ['dal-tadka', 'palak-paneer', 'masala-dosa'],
  'vegan': ['dal-tadka', 'masala-dosa'],
  'muscle-building': ['egg-tomato-masala', 'chicken-chettinad'],
  'healthy-breakfast': ['masala-dosa'],
  'healthy-dinner': ['palak-paneer', 'dal-tadka'],
}

export default function HealthyFoods() {
  const [selectedGoal, setSelectedGoal] = useState<HealthGoal | null>(null)

  const filteredRecipes = selectedGoal
    ? MOCK_RECIPES.filter(r =>
        (GOAL_RECIPES[selectedGoal] || []).some(id => r.id.startsWith(id.split('-')[0]))
      )
    : MOCK_RECIPES

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
          <Heart size={16} /> Healthy Food AI
        </div>
        <h1 className="section-title">Eat Smart, Cook Right</h1>
        <p className="section-subtitle">AI-curated recipes based on your health goals</p>
      </div>

      {/* Disclaimer */}
      <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-8 max-w-3xl mx-auto">
        <AlertTriangle size={18} className="text-amber-500 mt-0.5 flex-shrink-0" />
        <p className="text-sm text-amber-800 leading-relaxed">
          <strong>Health Disclaimer:</strong> The nutritional information and recipes provided are for general food information purposes only and do not constitute medical or dietary advice. Consult a qualified nutritionist or healthcare professional for personalized dietary guidance.
        </p>
      </div>

      {/* Goal Selector */}
      <div className="mb-10">
        <h2 className="font-display font-bold text-brand-brown text-xl mb-5 text-center">
          Select Your Health Goal
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {GOALS.map(({ id, label, emoji, desc, color }) => (
            <button
              key={id}
              onClick={() => setSelectedGoal(selectedGoal === id ? null : id)}
              className={`p-4 rounded-2xl border-2 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card ${
                selectedGoal === id
                  ? 'border-brand-orange bg-orange-50 shadow-card'
                  : 'border-orange-100 bg-white hover:border-orange-300'
              }`}
            >
              <div className="text-3xl mb-2">{emoji}</div>
              <h3 className="font-semibold text-brand-brown text-sm mb-0.5">{label}</h3>
              <p className="text-xs text-brand-brown-light">{desc}</p>
              {selectedGoal === id && (
                <div className="mt-2 text-xs text-brand-orange font-medium">✓ Selected</div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Nutrition Guide */}
      {selectedGoal && (
        <div className="bg-gradient-to-r from-brand-brown to-brand-brown-light text-white rounded-2xl p-6 mb-8">
          <h3 className="font-display font-bold text-xl mb-3">
            {GOALS.find(g => g.id === selectedGoal)?.emoji} {GOALS.find(g => g.id === selectedGoal)?.label} Guide
          </h3>
          <div className="grid sm:grid-cols-3 gap-4 text-sm">
            {selectedGoal === 'high-protein' && (
              <>
                <div className="bg-white/10 rounded-xl p-3"><div className="text-brand-gold font-bold">Protein Goal</div><div className="text-orange-200">1.6-2.2g per kg body weight</div></div>
                <div className="bg-white/10 rounded-xl p-3"><div className="text-brand-gold font-bold">Best Foods</div><div className="text-orange-200">Eggs, Chicken, Dal, Paneer</div></div>
                <div className="bg-white/10 rounded-xl p-3"><div className="text-brand-gold font-bold">Tip</div><div className="text-orange-200">Spread protein across all meals for best absorption</div></div>
              </>
            )}
            {selectedGoal === 'weight-management' && (
              <>
                <div className="bg-white/10 rounded-xl p-3"><div className="text-brand-gold font-bold">Calorie Range</div><div className="text-orange-200">1400-1800 kcal/day typically</div></div>
                <div className="bg-white/10 rounded-xl p-3"><div className="text-brand-gold font-bold">Focus</div><div className="text-orange-200">High fiber, lean protein, complex carbs</div></div>
                <div className="bg-white/10 rounded-xl p-3"><div className="text-brand-gold font-bold">Tip</div><div className="text-orange-200">Eat slowly and mindfully to feel fuller longer</div></div>
              </>
            )}
            {(selectedGoal === 'vegetarian' || selectedGoal === 'vegan') && (
              <>
                <div className="bg-white/10 rounded-xl p-3"><div className="text-brand-gold font-bold">Key Nutrients</div><div className="text-orange-200">B12, Iron, Calcium, Omega-3</div></div>
                <div className="bg-white/10 rounded-xl p-3"><div className="text-brand-gold font-bold">Protein Sources</div><div className="text-orange-200">Dal, Tofu, Paneer, Legumes</div></div>
                <div className="bg-white/10 rounded-xl p-3"><div className="text-brand-gold font-bold">Tip</div><div className="text-orange-200">Combine grains and legumes for complete protein</div></div>
              </>
            )}
            {!['high-protein', 'weight-management', 'vegetarian', 'vegan'].includes(selectedGoal) && (
              <>
                <div className="bg-white/10 rounded-xl p-3"><div className="text-brand-gold font-bold">Goal</div><div className="text-orange-200">{GOALS.find(g => g.id === selectedGoal)?.desc}</div></div>
                <div className="bg-white/10 rounded-xl p-3"><div className="text-brand-gold font-bold">Approach</div><div className="text-orange-200">Balanced nutrition with whole Indian foods</div></div>
                <div className="bg-white/10 rounded-xl p-3"><div className="text-brand-gold font-bold">Remember</div><div className="text-orange-200">Consistency matters more than perfection</div></div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Recipes */}
      <div>
        <h2 className="font-display font-bold text-brand-brown text-2xl mb-6">
          {selectedGoal
            ? `${GOALS.find(g => g.id === selectedGoal)?.emoji} ${GOALS.find(g => g.id === selectedGoal)?.label} Recipes`
            : '🥗 All Healthy Recipes'}
          <span className="text-base font-normal text-brand-brown-light ml-2">({filteredRecipes.length} recipes)</span>
        </h2>
        {filteredRecipes.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRecipes.map(recipe => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-brand-brown-light">
            <div className="text-5xl mb-3">🥗</div>
            <p>No recipes found for this goal yet. More coming soon!</p>
          </div>
        )}
      </div>
    </div>
  )
}
