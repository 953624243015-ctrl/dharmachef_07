import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Mic, Camera, Zap, Star, ArrowRight, Sparkles
} from 'lucide-react'
import { useApp } from '../context/AppContext'

const HERO_FEATURES = [
  { icon: '🤖', title: 'AI Recipe Generation', desc: 'Enter any ingredients and get a perfect recipe instantly' },
  { icon: '🎙️', title: 'Tamil Voice Chef', desc: 'Step-by-step cooking in natural Tamil language' },
  { icon: '📸', title: 'Photo to Recipe', desc: 'Upload a photo of your fridge and get recipe ideas' },
  { icon: '📅', title: '7-Day Meal Planner', desc: 'AI-powered weekly meal plans tailored to your goals' },
  { icon: '🌿', title: 'Healthy Food AI', desc: 'Recipes filtered by your health goals and dietary needs' },
  { icon: '🗺️', title: 'Regional Cuisines', desc: 'Authentic recipes from every corner of India' },
]

const FEATURED_STATS = [
  { value: '1000+', label: 'Recipes', icon: '📚' },
  { value: '15+', label: 'Cuisines', icon: '🗺️' },
  { value: '3', label: 'Languages', icon: '🗣️' },
  { value: '100%', label: 'AI Powered', icon: '🤖' },
]

const TESTIMONIALS = [
  { name: 'Priya S.', location: 'Chennai', text: 'The Tamil voice chef is amazing! It feels like my amma is guiding me through every step. 😍', rating: 5 },
  { name: 'Rahul M.', location: 'Bangalore', text: 'I just photo my fridge and Dharma Chef creates a recipe from whatever is inside. Mind-blowing!', rating: 5 },
  { name: 'Kavitha R.', location: 'Coimbatore', text: 'The meal planner has transformed my weekly cooking. I save so much time and money.', rating: 5 },
]

export default function Home() {
  const [ingredients, setIngredients] = useState('')
  const { setChatOpen } = useApp()
  const navigate = useNavigate()

  const handleGenerate = () => {
    if (ingredients.trim()) {
      navigate(`/recipes?ingredients=${encodeURIComponent(ingredients)}`)
    } else {
      navigate('/recipes')
    }
  }

  return (
    <div className="overflow-hidden">
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center bg-gradient-to-br from-brand-brown via-brand-brown-light to-orange-900 overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -right-20 w-96 h-96 bg-brand-orange/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 -left-20 w-80 h-80 bg-brand-gold/15 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/3 rounded-full blur-3xl" />
          {/* Floating food emojis */}
          {['🍛', '🥘', '🍲', '🌶️', '🧅', '🍅', '🥚', '🌿'].map((emoji, i) => (
            <div
              key={i}
              className="absolute text-2xl opacity-20 animate-float"
              style={{
                left: `${10 + i * 11}%`,
                top: `${15 + (i % 3) * 25}%`,
                animationDelay: `${i * 0.4}s`,
                animationDuration: `${3 + i * 0.3}s`,
              }}
            >
              {emoji}
            </div>
          ))}
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-24 relative z-10 w-full">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: Text */}
            <div className="text-white animate-slide-up">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium mb-6 border border-white/20">
                <Sparkles size={16} className="text-brand-gold" />
                AI-Powered Indian Cooking Assistant
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold leading-tight mb-4">
                Cook Smarter with{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-gold to-brand-orange-light">
                  Dharma Chef
                </span>
              </h1>

              <p className="text-orange-200 text-lg sm:text-xl leading-relaxed mb-8 max-w-lg">
                Tell us what ingredients you have. Dharma Chef will create the perfect recipe for you.
              </p>

              {/* Ingredient Input Box */}
              <div className="bg-white rounded-2xl p-2 shadow-2xl mb-4 flex flex-col sm:flex-row gap-2">
                <div className="flex-1 relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-300 text-lg">🧅</div>
                  <input
                    type="text"
                    value={ingredients}
                    onChange={e => setIngredients(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleGenerate()}
                    placeholder="What ingredients do you have?"
                    className="w-full pl-10 pr-4 py-3.5 text-brand-brown placeholder-orange-300 bg-transparent outline-none text-sm sm:text-base"
                  />
                </div>
                <div className="flex gap-2 sm:gap-2">
                  <button
                    onClick={handleGenerate}
                    className="flex-1 sm:flex-none btn-primary py-3 px-5 text-sm whitespace-nowrap"
                  >
                    <Zap size={16} /> Generate Recipe
                  </button>
                  <Link
                    to="/photo-recipe"
                    className="flex-shrink-0 btn-secondary py-3 px-4 text-sm"
                    title="Upload Food Photo"
                  >
                    <Camera size={16} />
                    <span className="hidden sm:inline">Photo</span>
                    <span className="text-xs">📸</span>
                  </Link>
                </div>
              </div>

              <p className="text-orange-300 text-sm mb-2">
                Example: <span className="text-white">Tomato, Onion, Egg, Rice</span>
              </p>

              {/* CTA Row */}
              <div className="flex flex-wrap gap-3 mt-6">
                <Link to="/voice-chef" className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/30 px-4 py-2.5 rounded-xl text-white text-sm font-medium transition-all">
                  <Mic size={16} className="text-brand-gold" /> Tamil Voice Chef 🎙️
                </Link>
                <button
                  onClick={() => setChatOpen(true)}
                  className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/30 px-4 py-2.5 rounded-xl text-white text-sm font-medium transition-all"
                >
                  🤖 Ask Dharma AI
                </button>
              </div>
            </div>

            {/* Right: Feature preview card */}
            <div className="hidden lg:flex flex-col gap-4 animate-fade-in">
              {/* Mock recipe card */}
              <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
                <div className="relative h-48 bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center">
                  <span className="text-7xl">🍛</span>
                  <div className="absolute bottom-3 left-3 right-3 flex gap-2">
                    <span className="bg-white/90 text-brand-orange text-xs font-bold px-2 py-1 rounded-full">Easy</span>
                    <span className="bg-white/90 text-brand-brown text-xs font-bold px-2 py-1 rounded-full">20 min</span>
                    <span className="bg-white/90 text-brand-brown text-xs font-bold px-2 py-1 rounded-full">2 servings</span>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-display font-bold text-brand-brown text-xl mb-1">Egg Tomato Masala</h3>
                  <p className="text-xs text-brand-brown-light mb-3">முட்டை தக்காளி மசாலா</p>
                  <div className="flex items-center gap-3 text-xs text-brand-brown-light mb-4">
                    <span>⏱ Prep: 10 min</span>
                    <span>🔥 Cook: 20 min</span>
                    <span>🍽 285 kcal</span>
                  </div>
                  <div className="flex gap-2">
                    <button className="btn-primary flex-1 py-2.5 text-sm">🍳 Start Cooking</button>
                    <button className="btn-secondary py-2.5 px-4 text-sm">🎙️ Tamil</button>
                  </div>
                </div>
              </div>

              {/* Voice indicator */}
              <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl px-5 py-4 flex items-center gap-4">
                <div className="flex gap-1 items-center">
                  {[1, 2, 3, 4, 5].map(i => (
                    <div
                      key={i}
                      className="w-1.5 bg-brand-gold rounded-full voice-bar"
                      style={{ height: `${12 + i * 4}px` }}
                    />
                  ))}
                </div>
                <div>
                  <p className="text-white text-sm font-medium">Tamil Voice Chef Active</p>
                  <p className="text-orange-300 text-xs">"முட்டைகளை வேக வையுங்கள்..."</p>
                </div>
                <div className="ml-auto text-2xl animate-float">🎙️</div>
              </div>
            </div>
          </div>
        </div>

        {/* Wave separator */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 60L1440 60L1440 30C1200 60 960 0 720 30C480 60 240 0 0 30L0 60Z" fill="#FFF8F0" />
          </svg>
        </div>
      </section>

      {/* ── Stats ────────────────────────────────────────────────────────── */}
      <section className="bg-brand-cream py-10">
        <div className="max-w-4xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {FEATURED_STATS.map(({ value, label, icon }) => (
              <div key={label} className="text-center">
                <div className="text-3xl mb-2">{icon}</div>
                <div className="text-3xl font-display font-bold text-brand-orange">{value}</div>
                <div className="text-sm text-brand-brown-light">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <h2 className="section-title">Everything You Need to Cook Smarter</h2>
            <p className="section-subtitle">Powered by AI, designed for Indian kitchens</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {HERO_FEATURES.map(({ icon, title, desc }) => (
              <div key={title} className="group p-6 rounded-2xl border-2 border-orange-100 hover:border-brand-orange hover:shadow-card-hover transition-all duration-300 bg-white hover:bg-orange-50/30">
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">{icon}</div>
                <h3 className="font-semibold text-brand-brown text-lg mb-2">{title}</h3>
                <p className="text-brand-brown-light text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Voice Chef Promo ─────────────────────────────────────────────── */}
      <section className="py-20 bg-gradient-to-br from-brand-brown to-brand-brown-light text-white overflow-hidden relative">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-orange/20 rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-brand-orange/20 px-4 py-2 rounded-full text-sm font-medium mb-6 border border-brand-orange/30 text-orange-200">
                <Mic size={16} className="text-brand-gold" /> Unique Feature
              </div>
              <h2 className="text-4xl font-display font-bold mb-4">
                Cook with Tamil{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-gold to-brand-orange-light">
                  Voice Chef 🎙️
                </span>
              </h2>
              <p className="text-orange-200 text-lg mb-6 leading-relaxed">
                Dharma Voice Chef guides you through every cooking step in natural, friendly Tamil. Just listen and cook – no need to read!
              </p>
              <div className="bg-white/10 border border-white/20 rounded-2xl p-5 mb-6">
                <p className="text-orange-300 text-xs font-medium mb-2">DHARMA VOICE CHEF 🎙️</p>
                <p className="text-white text-sm leading-relaxed italic">
                  "வணக்கம்! இன்று நாம் Egg Tomato Masala செய்யப் போகிறோம். முதலில் கடாயில் எண்ணெய் ஊற்றி சூடாக்குங்கள்..."
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link to="/voice-chef" className="btn-primary text-sm py-3 px-6">
                  Try Voice Chef <ArrowRight size={16} />
                </Link>
                <div className="flex items-center gap-2 text-sm text-orange-200">
                  <span className="bg-white/10 px-3 py-1.5 rounded-lg">தமிழ் 🇮🇳</span>
                  <span className="bg-white/10 px-3 py-1.5 rounded-lg">English 🇬🇧</span>
                  <span className="bg-white/10 px-3 py-1.5 rounded-lg">Tanglish</span>
                </div>
              </div>
            </div>
            <div className="flex justify-center">
              {/* Animated voice UI mockup */}
              <div className="w-72 bg-white/10 backdrop-blur-sm border border-white/20 rounded-3xl p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-brand-orange rounded-full flex items-center justify-center text-2xl">🎙️</div>
                  <div>
                    <p className="font-bold text-sm">Dharma Voice Chef</p>
                    <p className="text-orange-300 text-xs">Tamil • Step 2 of 6</p>
                  </div>
                </div>
                <div className="flex items-center justify-center gap-1.5 mb-6 h-12">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div
                      key={i}
                      className="w-2 bg-brand-orange rounded-full voice-bar opacity-80"
                      style={{ height: `${16 + Math.sin(i * 0.8) * 14}px` }}
                    />
                  ))}
                </div>
                <p className="text-center text-sm text-orange-200 mb-6">
                  "வெங்காயத்தை பொன்னிறமாக வதக்குங்கள்"
                </p>
                <div className="flex items-center justify-center gap-3">
                  {['⏮', '▶', '⏭'].map(ctrl => (
                    <div key={ctrl} className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-lg hover:bg-brand-orange transition-colors cursor-pointer">
                      {ctrl}
                    </div>
                  ))}
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs text-orange-300">
                  <div className="bg-white/10 rounded-lg py-2">🔁 Repeat</div>
                  <div className="bg-white/10 rounded-lg py-2">⏱ Timer</div>
                  <div className="bg-white/10 rounded-lg py-2">🔊 Vol</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Testimonials ─────────────────────────────────────────────────── */}
      <section className="py-20 bg-brand-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <h2 className="section-title">Loved by Home Cooks</h2>
            <p className="section-subtitle">Real stories from our community</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map(({ name, location, text, rating }) => (
              <div key={name} className="card p-6">
                <div className="flex items-center gap-1 mb-4">
                  {Array.from({ length: rating }).map((_, i) => (
                    <Star key={i} size={16} className="text-brand-gold fill-brand-gold" />
                  ))}
                </div>
                <p className="text-brand-brown-light text-sm leading-relaxed mb-5 italic">"{text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-brand-orange to-brand-gold rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-brand-brown text-sm">{name}</p>
                    <p className="text-brand-brown-light text-xs">{location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────────────── */}
      <section className="py-20 bg-gradient-to-r from-brand-orange to-brand-gold text-white">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <div className="text-6xl mb-4 animate-float">🍳</div>
          <h2 className="text-4xl font-display font-bold mb-4">
            Ready to Cook Smarter?
          </h2>
          <p className="text-orange-100 text-lg mb-8">
            Your Ingredients. Your Taste. Your AI Chef.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/signup" className="bg-white text-brand-orange font-bold px-8 py-4 rounded-2xl hover:shadow-xl hover:-translate-y-0.5 transition-all text-lg">
              Get Started Free
            </Link>
            <Link to="/recipes" className="border-2 border-white text-white font-bold px-8 py-4 rounded-2xl hover:bg-white/10 transition-all text-lg">
              Explore Recipes
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
