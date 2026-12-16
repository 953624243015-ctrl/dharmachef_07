import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, BookmarkPlus, Calendar, Clock, Settings, Edit3, Star, ChefHat } from 'lucide-react'
import { useApp } from '../context/AppContext'
import RecipeCard from '../components/ui/RecipeCard'
import EmptyState from '../components/ui/EmptyState'

const TABS = ['My Recipes', 'Favorites', 'Meal Plans', 'Cooking History']

const CUISINE_OPTIONS = ['South Indian', 'North Indian', 'Chettinad', 'Kerala', 'Bengali', 'Continental']
const DIET_OPTIONS = [
  { value: 'vegetarian', label: '🌿 Vegetarian' },
  { value: 'vegan', label: '🥦 Vegan' },
  { value: 'non-vegetarian', label: '🍗 Non-Vegetarian' },
  { value: 'eggetarian', label: '🥚 Eggetarian' },
]

export default function Profile() {
  const { user, isAuthenticated, savedRecipes, logout } = useApp()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('Favorites')
  const [editing, setEditing] = useState(false)

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="text-6xl mb-4 animate-float">👨‍🍳</div>
        <h2 className="text-2xl font-display font-bold text-brand-brown mb-2">Sign In to View Profile</h2>
        <p className="text-brand-brown-light mb-8">Create an account to save recipes, track cooking history, and get personalized recommendations.</p>
        <div className="flex gap-3 justify-center">
          <Link to="/login" className="btn-secondary">Login</Link>
          <Link to="/signup" className="btn-primary">Sign Up Free</Link>
        </div>
      </div>
    )
  }

  const mockHistory = [
    { id: '1', recipeName: 'Egg Tomato Masala', cookedAt: '2026-08-28', rating: 5 },
    { id: '2', recipeName: 'Dal Tadka', cookedAt: '2026-08-25', rating: 4 },
    { id: '3', recipeName: 'Masala Dosa', cookedAt: '2026-08-20', rating: 5 },
  ]

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      {/* Profile Header */}
      <div className="card p-6 mb-8">
        <div className="flex flex-col sm:flex-row gap-6 items-start">
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <div className="w-24 h-24 bg-gradient-to-br from-brand-orange to-brand-gold rounded-2xl flex items-center justify-center text-4xl text-white font-display font-bold shadow-lg">
              {user!.name.charAt(0).toUpperCase()}
            </div>
            <button className="absolute -bottom-2 -right-2 w-8 h-8 bg-white border-2 border-orange-200 rounded-full flex items-center justify-center text-brand-orange shadow-sm hover:border-brand-orange transition-colors">
              <Edit3 size={13} />
            </button>
          </div>

          {/* Info */}
          <div className="flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
              <h1 className="text-2xl font-display font-bold text-brand-brown">{user!.name}</h1>
              <span className="badge-green text-xs px-3 py-1">🌿 {user!.dietaryPreference}</span>
            </div>
            <p className="text-brand-brown-light text-sm mb-4">{user!.email}</p>
            <div className="flex flex-wrap gap-2">
              <span className="tag text-xs">🎙️ Tamil Voice</span>
              <span className="tag text-xs">🍛 South Indian</span>
              <span className="tag text-xs">{savedRecipes.length} Saved Recipes</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <button
              onClick={() => setEditing(!editing)}
              className="btn-secondary text-sm py-2 px-4"
            >
              <Settings size={15} /> {editing ? 'Save' : 'Edit Profile'}
            </button>
            <button
              onClick={() => { logout(); navigate('/') }}
              className="px-4 py-2 text-sm font-medium text-red-600 border-2 border-red-200 rounded-xl hover:bg-red-50 transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Edit Form */}
        {editing && (
          <div className="mt-6 pt-6 border-t border-orange-100 grid sm:grid-cols-2 gap-4 animate-slide-up">
            <div>
              <label className="block text-sm font-semibold text-brand-brown mb-1">Name</label>
              <input defaultValue={user!.name} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-brand-brown mb-1">Dietary Preference</label>
              <select defaultValue={user!.dietaryPreference} className="input-field">
                {DIET_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-brand-brown mb-1">Voice Language</label>
              <select defaultValue={user!.preferredLanguage} className="input-field">
                <option value="tamil">தமிழ் 🇮🇳</option>
                <option value="english">English 🇬🇧</option>
                <option value="tanglish">Tanglish</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-brand-brown mb-1">Favorite Cuisines</label>
              <div className="flex flex-wrap gap-2">
                {CUISINE_OPTIONS.map(c => (
                  <button key={c} className={`px-3 py-1 text-xs rounded-full border transition-colors ${user!.favoriteCuisines?.includes(c) ? 'bg-brand-orange text-white border-brand-orange' : 'border-orange-200 text-brand-brown hover:border-brand-orange'}`}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { icon: BookmarkPlus, label: 'Saved Recipes', value: savedRecipes.length, color: 'text-brand-orange' },
          { icon: Calendar, label: 'Meal Plans', value: 2, color: 'text-blue-500' },
          { icon: Clock, label: 'Cooked', value: mockHistory.length, color: 'text-green-500' },
          { icon: Star, label: 'Avg Rating', value: '4.8', color: 'text-yellow-500' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="card p-5 text-center">
            <Icon size={24} className={`${color} mx-auto mb-2`} />
            <div className={`text-2xl font-bold ${color}`}>{value}</div>
            <div className="text-xs text-brand-brown-light">{label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto gap-1 mb-6 bg-white rounded-2xl p-1.5 shadow-card scrollbar-hide">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-shrink-0 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              activeTab === tab
                ? 'bg-brand-orange text-white shadow-sm'
                : 'text-brand-brown hover:text-brand-orange'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'Favorites' && (
        savedRecipes.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedRecipes.map(recipe => <RecipeCard key={recipe.id} recipe={recipe} />)}
          </div>
        ) : (
          <EmptyState
            icon="❤️"
            title="No saved recipes yet"
            description="Browse recipes and tap the bookmark icon to save your favourites here."
            action={<Link to="/recipes" className="btn-primary">Explore Recipes</Link>}
          />
        )
      )}

      {activeTab === 'My Recipes' && (
        <EmptyState
          icon="👨‍🍳"
          title="No custom recipes yet"
          description="Your AI-generated and custom recipes will appear here."
          action={<Link to="/recipes" className="btn-primary">Generate a Recipe</Link>}
        />
      )}

      {activeTab === 'Meal Plans' && (
        <EmptyState
          icon="📅"
          title="No meal plans saved"
          description="Generate a weekly meal plan and save it here."
          action={<Link to="/meal-planner" className="btn-primary">Create Meal Plan</Link>}
        />
      )}

      {activeTab === 'Cooking History' && (
        <div className="space-y-3">
          {mockHistory.map(entry => (
            <div key={entry.id} className="card p-4 flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">🍳</div>
              <div className="flex-1">
                <h4 className="font-semibold text-brand-brown">{entry.recipeName}</h4>
                <p className="text-xs text-brand-brown-light">{entry.cookedAt}</p>
              </div>
              <div className="flex items-center gap-1">
                {Array.from({ length: entry.rating || 0 }).map((_, i) => (
                  <Star key={i} size={14} className="text-brand-gold fill-brand-gold" />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
