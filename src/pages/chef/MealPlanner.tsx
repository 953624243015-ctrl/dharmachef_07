import React, { useState } from 'react'
import { Calendar, RefreshCw, Download, BookmarkPlus, ChevronDown, ChevronUp } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import type { DayMealPlan, MealPlanPreferences } from '../../types'
import LoadingSpinner from '../../components/ui/LoadingSpinner'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const MOCK_MEAL_PLAN: DayMealPlan[] = [
  { day: 'Monday', breakfast: { recipeName: 'Masala Dosa', calories: 210, prepTime: 15 }, lunch: { recipeName: 'Dal Tadka + Rice', calories: 420, prepTime: 25 }, dinner: { recipeName: 'Palak Paneer + Chapati', calories: 380, prepTime: 30 } },
  { day: 'Tuesday', breakfast: { recipeName: 'Idli + Sambar', calories: 180, prepTime: 10 }, lunch: { recipeName: 'Chicken Chettinad + Rice', calories: 520, prepTime: 45 }, dinner: { recipeName: 'Egg Tomato Masala + Rice', calories: 340, prepTime: 25 } },
  { day: 'Wednesday', breakfast: { recipeName: 'Poha + Chai', calories: 165, prepTime: 10 }, lunch: { recipeName: 'Rajma + Jeera Rice', calories: 450, prepTime: 30 }, dinner: { recipeName: 'Vegetable Soup + Bread', calories: 220, prepTime: 20 } },
  { day: 'Thursday', breakfast: { recipeName: 'Upma + Chutney', calories: 190, prepTime: 15 }, lunch: { recipeName: 'Paneer Butter Masala + Naan', calories: 540, prepTime: 35 }, dinner: { recipeName: 'Dal + Roti + Salad', calories: 360, prepTime: 25 } },
  { day: 'Friday', breakfast: { recipeName: 'Pongal + Sambar', calories: 230, prepTime: 20 }, lunch: { recipeName: 'Fish Curry + Rice', calories: 480, prepTime: 40 }, dinner: { recipeName: 'Vegetable Fried Rice', calories: 310, prepTime: 20 } },
  { day: 'Saturday', breakfast: { recipeName: 'Rava Dosa + Chutney', calories: 240, prepTime: 15 }, lunch: { recipeName: 'Mutton Biryani', calories: 620, prepTime: 60 }, dinner: { recipeName: 'Tomato Soup + Bread', calories: 180, prepTime: 15 } },
  { day: 'Sunday', breakfast: { recipeName: 'Paratha + Pickle', calories: 280, prepTime: 20 }, lunch: { recipeName: 'Sunday Special Chicken Curry', calories: 560, prepTime: 50 }, dinner: { recipeName: 'Khichdi + Papad', calories: 320, prepTime: 20 } },
]

const MEAL_EMOJIS: Record<string, string> = {
  breakfast: '🌅',
  lunch: '☀️',
  dinner: '🌙',
}

function delay(ms: number) {
  return new Promise(r => setTimeout(r, ms))
}

export default function MealPlanner() {
  const { user } = useApp()
  const [prefs, setPrefs] = useState<MealPlanPreferences>({
    diet: 'non-vegetarian',
    budget: 'medium',
    targetCalories: 2000,
    cuisine: ['South Indian'],
    maxCookTime: 45,
  })
  const [mealPlan, setMealPlan] = useState<DayMealPlan[] | null>(null)
  const [generating, setGenerating] = useState(false)
  const [savedPlan, setSavedPlan] = useState(false)
  const [expandedDay, setExpandedDay] = useState<string | null>('Monday')

  const generatePlan = async () => {
    setGenerating(true)
    await delay(2000)
    setMealPlan(MOCK_MEAL_PLAN)
    setGenerating(false)
    setExpandedDay('Monday')
  }

  const regenerate = async () => {
    setGenerating(true)
    await delay(1500)
    // Shuffle for demo
    setMealPlan([...MOCK_MEAL_PLAN].reverse())
    setGenerating(false)
  }

  const handleSave = () => {
    setSavedPlan(true)
    setTimeout(() => setSavedPlan(false), 2500)
  }

  const totalCalories = (plan: DayMealPlan) =>
    plan.breakfast.calories + plan.lunch.calories + plan.dinner.calories

  const weeklyCalories = mealPlan?.reduce((sum, d) => sum + totalCalories(d), 0) || 0

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 bg-orange-100 text-brand-orange px-4 py-2 rounded-full text-sm font-medium mb-4">
          <Calendar size={16} /> AI Meal Planner
        </div>
        <h1 className="section-title">7-Day AI Meal Planner</h1>
        <p className="section-subtitle">Get a personalized weekly meal plan tailored to your goals</p>
      </div>

      {/* Preferences Card */}
      <div className="card p-6 mb-8">
        <h2 className="font-display font-bold text-brand-brown text-xl mb-5">Your Preferences</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Diet */}
          <div>
            <label className="block text-sm font-semibold text-brand-brown mb-2">Diet Type</label>
            <select
              value={prefs.diet}
              onChange={e => setPrefs(p => ({ ...p, diet: e.target.value as MealPlanPreferences['diet'] }))}
              className="input-field"
            >
              <option value="vegetarian">🌿 Vegetarian</option>
              <option value="non-vegetarian">🍗 Non-Vegetarian</option>
              <option value="vegan">🥦 Vegan</option>
              <option value="eggetarian">🥚 Eggetarian</option>
            </select>
          </div>

          {/* Budget */}
          <div>
            <label className="block text-sm font-semibold text-brand-brown mb-2">Budget</label>
            <select
              value={prefs.budget}
              onChange={e => setPrefs(p => ({ ...p, budget: e.target.value as MealPlanPreferences['budget'] }))}
              className="input-field"
            >
              <option value="low">💰 Budget Friendly</option>
              <option value="medium">💳 Moderate</option>
              <option value="high">💎 Premium</option>
            </select>
          </div>

          {/* Calories */}
          <div>
            <label className="block text-sm font-semibold text-brand-brown mb-2">
              Target Calories: <span className="text-brand-orange">{prefs.targetCalories} kcal</span>
            </label>
            <input
              type="range"
              min={1200}
              max={3500}
              step={100}
              value={prefs.targetCalories}
              onChange={e => setPrefs(p => ({ ...p, targetCalories: Number(e.target.value) }))}
              className="w-full accent-brand-orange"
            />
            <div className="flex justify-between text-xs text-brand-brown-light mt-1">
              <span>1200</span><span>3500 kcal</span>
            </div>
          </div>

          {/* Cuisine */}
          <div>
            <label className="block text-sm font-semibold text-brand-brown mb-2">Cuisine</label>
            <select
              className="input-field"
              onChange={e => setPrefs(p => ({ ...p, cuisine: [e.target.value] }))}
            >
              <option>South Indian</option>
              <option>North Indian</option>
              <option>Mixed Indian</option>
              <option>Continental</option>
              <option>Chettinad</option>
            </select>
          </div>

          {/* Cook Time */}
          <div>
            <label className="block text-sm font-semibold text-brand-brown mb-2">
              Max Cook Time: <span className="text-brand-orange">{prefs.maxCookTime} min</span>
            </label>
            <input
              type="range"
              min={10}
              max={90}
              step={5}
              value={prefs.maxCookTime}
              onChange={e => setPrefs(p => ({ ...p, maxCookTime: Number(e.target.value) }))}
              className="w-full accent-brand-orange"
            />
            <div className="flex justify-between text-xs text-brand-brown-light mt-1">
              <span>10 min</span><span>90 min</span>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={generatePlan} disabled={generating} className="btn-primary flex-1 py-4 text-base">
            {generating
              ? <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Generating Plan...</>
              : <><Calendar size={20} /> Generate My Meal Plan</>
            }
          </button>
        </div>
      </div>

      {/* Loading */}
      {generating && <LoadingSpinner size="lg" message="AI is building your personalized meal plan..." className="py-12" />}

      {/* Meal Plan */}
      {mealPlan && !generating && (
        <div className="animate-slide-up">
          {/* Summary */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            {[
              { label: 'Weekly Calories', value: weeklyCalories.toLocaleString(), unit: 'kcal', icon: '🔥' },
              { label: 'Daily Average', value: Math.round(weeklyCalories / 7).toLocaleString(), unit: 'kcal', icon: '📊' },
              { label: 'Total Meals', value: '21', unit: 'meals', icon: '🍽' },
            ].map(({ label, value, unit, icon }) => (
              <div key={label} className="card p-4 text-center">
                <div className="text-2xl mb-1">{icon}</div>
                <div className="font-bold text-brand-orange text-xl">{value}</div>
                <div className="text-xs text-brand-brown-light">{unit}</div>
                <div className="text-xs text-brand-brown mt-1">{label}</div>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mb-6">
            <button onClick={regenerate} className="btn-secondary flex items-center gap-2 py-2.5 px-5">
              <RefreshCw size={16} /> Regenerate
            </button>
            <button
              onClick={handleSave}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm border-2 transition-all ${savedPlan ? 'bg-green-500 border-green-500 text-white' : 'border-orange-200 text-brand-brown hover:border-brand-orange'}`}
            >
              <BookmarkPlus size={16} />
              {savedPlan ? '✓ Plan Saved!' : 'Save Plan'}
            </button>
            <button
              onClick={() => {
                const text = mealPlan.map(d =>
                  `${d.day}:\n  Breakfast: ${d.breakfast.recipeName}\n  Lunch: ${d.lunch.recipeName}\n  Dinner: ${d.dinner.recipeName}`
                ).join('\n\n')
                navigator.clipboard.writeText(text)
              }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm border-2 border-orange-200 text-brand-brown hover:border-brand-orange transition-all"
            >
              <Download size={16} /> Copy Plan
            </button>
          </div>

          {/* Days */}
          <div className="space-y-3">
            {mealPlan.map(day => (
              <div key={day.day} className="card overflow-hidden">
                <button
                  onClick={() => setExpandedDay(expandedDay === day.day ? null : day.day)}
                  className="w-full flex items-center justify-between p-4 hover:bg-orange-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-brand-orange to-brand-gold rounded-xl flex items-center justify-center text-white font-bold text-sm">
                      {day.day.slice(0, 3)}
                    </div>
                    <div className="text-left">
                      <h3 className="font-bold text-brand-brown">{day.day}</h3>
                      <p className="text-xs text-brand-brown-light">{totalCalories(day)} kcal total</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-brand-brown-light">
                    <span className="hidden sm:flex items-center gap-3">
                      <span>🌅 {day.breakfast.recipeName}</span>
                      <span>•</span>
                      <span>☀️ {day.lunch.recipeName}</span>
                    </span>
                    {expandedDay === day.day ? <ChevronUp size={18} className="text-brand-orange" /> : <ChevronDown size={18} />}
                  </div>
                </button>
                {expandedDay === day.day && (
                  <div className="px-4 pb-4 grid sm:grid-cols-3 gap-3 border-t border-orange-100 pt-4">
                    {(['breakfast', 'lunch', 'dinner'] as const).map(mealType => {
                      const meal = day[mealType]
                      return (
                        <div key={mealType} className="bg-orange-50 rounded-xl p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xl">{MEAL_EMOJIS[mealType]}</span>
                            <span className="text-xs font-semibold text-brand-brown-light uppercase tracking-wide">{mealType}</span>
                          </div>
                          <h4 className="font-semibold text-brand-brown text-sm mb-2">{meal.recipeName}</h4>
                          <div className="flex items-center justify-between text-xs text-brand-brown-light">
                            <span>🔥 {meal.calories} kcal</span>
                            <span>⏱ {meal.prepTime} min</span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {!mealPlan && !generating && (
        <div className="text-center py-16">
          <div className="text-6xl mb-4 animate-float">📅</div>
          <h3 className="text-xl font-display font-bold text-brand-brown mb-2">No Meal Plan Yet</h3>
          <p className="text-brand-brown-light text-sm">Set your preferences above and generate your personalized 7-day meal plan.</p>
        </div>
      )}
    </div>
  )
}
