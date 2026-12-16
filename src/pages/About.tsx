import React from 'react'
import { Link } from 'react-router-dom'
import { ChefHat, Mic, Brain, Globe, Heart, Shield } from 'lucide-react'

const FEATURES = [
  { icon: Brain, title: 'AI Recipe Engine', desc: 'Advanced LLM generates personalised recipes from any combination of ingredients, considering your diet and preferences.' },
  { icon: Mic, title: 'Tamil Voice Chef', desc: 'Natural Tamil TTS guides you step-by-step through cooking. Supports Tamil, English and Tanglish.' },
  { icon: '📸', title: 'Vision AI', desc: 'Upload a photo of your fridge or vegetables and our Vision AI detects ingredients automatically.' },
  { icon: '📅', title: 'Smart Meal Planner', desc: 'Get a complete 7-day meal plan personalised to your diet, budget, cuisine and calorie goals.' },
  { icon: Globe, title: 'Regional Cuisines', desc: 'Authentic recipes from all major Indian regional cuisines – Tamil Nadu, Kerala, Punjab, Bengal and more.' },
  { icon: Heart, title: 'Healthy Food AI', desc: 'Recipes curated for specific health goals like high protein, weight management, vegan and more.' },
]

export default function About() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-brown to-brand-brown-light py-20 text-white text-center relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-orange/20 rounded-full blur-3xl" />
        </div>
        <div className="max-w-3xl mx-auto px-4 relative z-10">
          <div className="text-6xl mb-4 animate-float">🍳</div>
          <h1 className="text-5xl font-display font-bold mb-4">About Chef Dharma</h1>
          <p className="text-orange-200 text-xl leading-relaxed">
            Food Delivery &amp; Order Tracking System — order from the menu, and follow every step to your door.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
        {/* Mission */}
        <div className="text-center mb-16">
          <h2 className="section-title mb-4">Our Mission</h2>
          <p className="text-brand-brown-light text-lg leading-relaxed max-w-3xl mx-auto">
            Dharma Chef brings the power of AI to every Indian kitchen. We believe home cooking should be joyful, effortless, and accessible to everyone – regardless of cooking skill or available ingredients.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card p-6 hover:-translate-y-1 transition-transform duration-300">
              <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center mb-4">
                {typeof Icon === 'string' ? (
                  <span className="text-2xl">{Icon}</span>
                ) : (
                  <Icon size={24} className="text-brand-orange" />
                )}
              </div>
              <h3 className="font-bold text-brand-brown text-lg mb-2">{title}</h3>
              <p className="text-brand-brown-light text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        {/* AI Architecture */}
        <div className="bg-gradient-to-br from-brand-brown to-brand-brown-light rounded-3xl p-8 text-white mb-16">
          <h2 className="text-3xl font-display font-bold mb-6 text-center">AI Architecture</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-semibold text-orange-200 mb-3">Text Input Flow</h3>
              <div className="space-y-2">
                {['User Input', 'Ingredient Processing', 'AI Recipe Engine', 'Recipe Generation', 'Nutrition Analysis', 'Tamil Voice Generation', 'Cooking Assistant'].map((step, i, arr) => (
                  <div key={step} className="flex items-center gap-2">
                    <div className="w-7 h-7 bg-brand-orange/30 border border-brand-orange/50 rounded-full flex items-center justify-center text-xs font-bold">{i + 1}</div>
                    <span className="text-sm text-orange-200">{step}</span>
                    {i < arr.length - 1 && <div className="ml-auto text-orange-400 text-xs">↓</div>}
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-orange-200 mb-3">Photo Input Flow</h3>
              <div className="space-y-2">
                {['Food Image Upload', 'Vision AI Analysis', 'Ingredient Detection', 'Ingredient Validation', 'Recipe Generator', 'Tamil Voice Chef', 'Cooking Assistant'].map((step, i, arr) => (
                  <div key={step} className="flex items-center gap-2">
                    <div className="w-7 h-7 bg-brand-gold/30 border border-brand-gold/50 rounded-full flex items-center justify-center text-xs font-bold">{i + 1}</div>
                    <span className="text-sm text-orange-200">{step}</span>
                    {i < arr.length - 1 && <div className="ml-auto text-orange-400 text-xs">↓</div>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-5 mb-12">
          <Shield size={20} className="text-amber-500 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="font-bold text-amber-800 mb-1">AI Safety & Disclaimer</h4>
            <ul className="text-sm text-amber-700 space-y-1 list-disc list-inside">
              <li>Nutritional values are approximate estimates only – not medical advice.</li>
              <li>Allergen warnings are informational – always verify with product labels.</li>
              <li>Dharma Chef does not provide medical, dietary, or clinical nutrition advice.</li>
              <li>Consult a qualified nutritionist or healthcare professional for health decisions.</li>
              <li>AI-generated recipes are suggestions; always use good cooking judgement.</li>
            </ul>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <h2 className="section-title mb-4">Order and Track Today</h2>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/menu" className="btn-primary text-base py-4 px-8">Browse the Menu</Link>
            <Link to="/signup" className="btn-secondary text-base py-4 px-8">Create an Account</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
