import React from 'react'
import { Link } from 'react-router-dom'
import { Clock, Flame, Users, Heart, BookmarkPlus, Share2 } from 'lucide-react'
import type { Recipe } from '../../types'
import { useApp } from '../../context/AppContext'
import clsx from 'clsx'

interface RecipeCardProps {
  recipe: Recipe
  compact?: boolean
  onStartCooking?: (recipe: Recipe) => void
}

const DIFFICULTY_COLOR = {
  Easy: 'bg-green-100 text-green-700',
  Medium: 'bg-orange-100 text-brand-orange',
  Hard: 'bg-red-100 text-red-600',
}

export default function RecipeCard({ recipe, compact = false, onStartCooking }: RecipeCardProps) {
  const { saveRecipe, unsaveRecipe, isRecipeSaved } = useApp()
  const saved = isRecipeSaved(recipe.id)

  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    saved ? unsaveRecipe(recipe.id) : saveRecipe(recipe)
  }

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (navigator.share) {
      navigator.share({ title: recipe.name, text: recipe.description, url: window.location.href })
    } else {
      navigator.clipboard.writeText(window.location.href)
    }
  }

  return (
    <div className="card group cursor-pointer hover:-translate-y-1 transition-all duration-300">
      {/* Image */}
      <div className="relative overflow-hidden h-48">
        {recipe.image ? (
          <img
            src={recipe.image}
            alt={recipe.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center text-5xl">
            🍛
          </div>
        )}
        {/* Overlay actions */}
        <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleSave}
            className={clsx(
              'w-9 h-9 rounded-full flex items-center justify-center shadow-md transition-all',
              saved
                ? 'bg-brand-orange text-white'
                : 'bg-white/90 text-brand-brown hover:bg-brand-orange hover:text-white'
            )}
          >
            <BookmarkPlus size={16} />
          </button>
          <button
            onClick={handleShare}
            className="w-9 h-9 bg-white/90 rounded-full flex items-center justify-center shadow-md hover:bg-brand-orange hover:text-white text-brand-brown transition-all"
          >
            <Share2 size={16} />
          </button>
        </div>
        {/* Diet badge */}
        {recipe.dietaryFlags.includes('vegetarian') && (
          <div className="absolute top-3 left-3 w-6 h-6 bg-white rounded-full flex items-center justify-center border-2 border-green-500">
            <div className="w-3 h-3 bg-green-500 rounded-full" />
          </div>
        )}
        {recipe.dietaryFlags.includes('non-vegetarian') && (
          <div className="absolute top-3 left-3 w-6 h-6 bg-white rounded-full flex items-center justify-center border-2 border-red-500">
            <div className="w-3 h-3 bg-red-500 rounded-full" />
          </div>
        )}
        {/* Difficulty */}
        <div className={clsx('absolute bottom-3 left-3 px-2 py-0.5 rounded-full text-xs font-semibold', DIFFICULTY_COLOR[recipe.difficulty])}>
          {recipe.difficulty}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-display font-bold text-brand-brown text-lg leading-tight mb-1 line-clamp-2 group-hover:text-brand-orange transition-colors">
          {recipe.name}
        </h3>
        {recipe.nameTamil && (
          <p className="text-xs text-brand-brown-light mb-2">{recipe.nameTamil}</p>
        )}
        {!compact && (
          <p className="text-sm text-brand-brown-light line-clamp-2 mb-3">{recipe.description}</p>
        )}

        {/* Stats */}
        <div className="flex items-center gap-4 text-xs text-brand-brown-light mb-4">
          <span className="flex items-center gap-1">
            <Clock size={13} className="text-brand-orange" />
            {recipe.prepTime + recipe.cookTime} min
          </span>
          <span className="flex items-center gap-1">
            <Flame size={13} className="text-brand-orange" />
            {recipe.nutrition.calories} kcal
          </span>
          <span className="flex items-center gap-1">
            <Users size={13} className="text-brand-orange" />
            {recipe.servings}
          </span>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {recipe.tags.slice(0, 3).map(tag => (
            <span key={tag} className="tag text-xs capitalize">#{tag}</span>
          ))}
        </div>

        {/* Action */}
        {onStartCooking ? (
          <button
            onClick={() => onStartCooking(recipe)}
            className="btn-primary w-full text-sm py-2.5"
          >
            🍳 Start Cooking
          </button>
        ) : (
          <Link
            to={`/recipes/${recipe.id}`}
            className="btn-primary w-full text-sm py-2.5 flex items-center justify-center gap-2"
          >
            View Recipe
          </Link>
        )}
      </div>
    </div>
  )
}
