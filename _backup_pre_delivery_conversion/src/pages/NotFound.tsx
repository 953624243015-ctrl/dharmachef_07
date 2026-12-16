import React from 'react'
import { Link } from 'react-router-dom'
import { Home, BookOpen, Mic } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="text-8xl mb-6 animate-float">🍳</div>
      <h1 className="text-6xl font-display font-bold text-brand-brown mb-2">404</h1>
      <h2 className="text-2xl font-display font-semibold text-brand-brown-light mb-4">
        Page Not Found
      </h2>
      <p className="text-brand-brown-light max-w-sm mx-auto mb-8 leading-relaxed">
        Looks like this page went up in smoke! Let's get you back to the kitchen.
      </p>
      <div className="flex flex-wrap gap-3 justify-center">
        <Link to="/" className="btn-primary py-3 px-6">
          <Home size={18} /> Go Home
        </Link>
        <Link to="/recipes" className="btn-secondary py-3 px-6">
          <BookOpen size={18} /> Browse Recipes
        </Link>
        <Link to="/voice-chef" className="btn-ghost py-3 px-6">
          <Mic size={18} /> Voice Chef
        </Link>
      </div>
    </div>
  )
}
