import React, { useState } from 'react'
import { MapPin } from 'lucide-react'
import { MOCK_RECIPES } from '../../services/recipeAI'
import RecipeCard from '../../components/ui/RecipeCard'

const REGIONS = [
  {
    id: 'tamil-nadu', name: 'Tamil Nadu', emoji: '🇮🇳', color: 'from-red-500 to-orange-500',
    dishes: ['Sambar', 'Rasam', 'Kothu Parotta', 'Pongal', 'Kara Kuzhambu', 'Chicken Chettinad', 'Idli', 'Dosa', 'Parotta'],
    desc: 'Rich spices, coconut, and tamarind-based gravies define Tamil Nadu\'s bold cuisine.',
  },
  {
    id: 'kerala', name: 'Kerala', emoji: '🥥', color: 'from-green-500 to-emerald-600',
    dishes: ['Kerala Fish Curry', 'Appam', 'Puttu', 'Sadya', 'Malabar Biryani', 'Kerala Prawn Curry'],
    desc: 'Coconut milk and fresh seafood make Kerala cuisine uniquely creamy and aromatic.',
  },
  {
    id: 'andhra', name: 'Andhra Pradesh', emoji: '🌶', color: 'from-red-600 to-red-800',
    dishes: ['Pesarattu', 'Gongura Chicken', 'Hyderabadi Biryani', 'Pulihora', 'Gutti Vankaya'],
    desc: 'One of India\'s spiciest cuisines, known for fiery curries and bold flavours.',
  },
  {
    id: 'karnataka', name: 'Karnataka', emoji: '🍚', color: 'from-yellow-500 to-orange-400',
    dishes: ['Bisi Bele Bath', 'Mysore Pak', 'Neer Dosa', 'Ragi Mudde', 'Coorg Pandi Curry'],
    desc: 'From the coastal Tulu to highland Coorg, Karnataka offers incredible diversity.',
  },
  {
    id: 'telangana', name: 'Telangana', emoji: '🍛', color: 'from-orange-500 to-yellow-500',
    dishes: ['Sarva Pindi', 'Sakinalu', 'Haleem', 'Mirchi Ka Salan', 'Bagara Baingan'],
    desc: 'Telangana cuisine is hearty, spiced with sesame and peanuts.',
  },
  {
    id: 'punjab', name: 'Punjab', emoji: '🧈', color: 'from-yellow-400 to-amber-500',
    dishes: ['Butter Chicken', 'Dal Makhani', 'Sarson da Saag', 'Makki ki Roti', 'Amritsari Kulcha'],
    desc: 'Rich, creamy, and indulgent – Punjab\'s cuisine is the heart of North Indian food.',
  },
  {
    id: 'rajasthan', name: 'Rajasthan', emoji: '🥘', color: 'from-orange-400 to-yellow-600',
    dishes: ['Dal Baati Churma', 'Laal Maas', 'Ker Sangri', 'Bajra Roti', 'Ghewar'],
    desc: 'Desert-adapted cuisine with rich ghee, dried spices and bold preserved flavours.',
  },
  {
    id: 'bengal', name: 'West Bengal', emoji: '🐟', color: 'from-blue-500 to-cyan-600',
    dishes: ['Macher Jhol', 'Shorshe Ilish', 'Rasogolla', 'Sandesh', 'Luchi Aloo Dom'],
    desc: 'Fish, mustard oil, and mishti (sweets) define the delicate palate of Bengal.',
  },
  {
    id: 'goa', name: 'Goa', emoji: '🌴', color: 'from-teal-500 to-green-500',
    dishes: ['Goan Fish Curry', 'Vindaloo', 'Xacuti', 'Bebinca', 'Sorpotel'],
    desc: 'Portuguese-influenced coastal cuisine with coconut, vinegar, and seafood.',
  },
  {
    id: 'maharashtra', name: 'Maharashtra', emoji: '🍲', color: 'from-purple-500 to-indigo-600',
    dishes: ['Pav Bhaji', 'Vada Pav', 'Puran Poli', 'Misal Pav', 'Kolhapuri Chicken'],
    desc: 'Street food to spicy coastal curries – Maharashtra\'s food scene is wonderfully diverse.',
  },
]

export default function RegionalRecipes() {
  const [selectedRegion, setSelectedRegion] = useState(REGIONS[0])

  // Filter recipes for selected region (fallback to all)
  const regionRecipes = MOCK_RECIPES.filter(
    r => r.region?.toLowerCase().includes(selectedRegion.id.replace('-', ' ').split(' ')[0])
      || r.cuisine?.toLowerCase().includes(selectedRegion.id.replace('-', ' ').split(' ')[0])
  )

  return (
    <div>
      {/* Hero */}
      <div className={`bg-gradient-to-br ${selectedRegion.color} py-16 text-white text-center relative overflow-hidden transition-all duration-500`}>
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative z-10 max-w-3xl mx-auto px-4">
          <div className="inline-flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full text-sm font-medium mb-4">
            <MapPin size={16} /> Regional Indian Cuisines
          </div>
          <div className="text-6xl mb-3">{selectedRegion.emoji}</div>
          <h1 className="text-4xl font-display font-bold mb-3">{selectedRegion.name}</h1>
          <p className="text-white/90 text-lg max-w-lg mx-auto">{selectedRegion.desc}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {/* Region Selector */}
        <div className="flex overflow-x-auto gap-3 pb-4 mb-8 scrollbar-hide -mx-4 px-4">
          {REGIONS.map(region => (
            <button
              key={region.id}
              onClick={() => setSelectedRegion(region)}
              className={`flex-shrink-0 flex flex-col items-center gap-1.5 px-4 py-3 rounded-2xl transition-all duration-200 ${
                selectedRegion.id === region.id
                  ? 'bg-brand-orange text-white shadow-md scale-105'
                  : 'bg-white text-brand-brown border border-orange-100 hover:border-brand-orange hover:shadow-card'
              }`}
            >
              <span className="text-2xl">{region.emoji}</span>
              <span className="text-xs font-semibold whitespace-nowrap">{region.name}</span>
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Popular Dishes */}
          <div className="lg:col-span-1">
            <div className="card p-5 sticky top-24">
              <h3 className="font-display font-bold text-brand-brown text-xl mb-4">
                {selectedRegion.emoji} Popular Dishes
              </h3>
              <div className="space-y-2">
                {selectedRegion.dishes.map((dish, i) => (
                  <div
                    key={dish}
                    className="flex items-center gap-3 py-2.5 px-3 bg-orange-50 rounded-xl hover:bg-orange-100 transition-colors cursor-pointer"
                  >
                    <span className="w-7 h-7 bg-brand-orange text-white text-xs rounded-full flex items-center justify-center font-bold flex-shrink-0">
                      {i + 1}
                    </span>
                    <span className="text-brand-brown text-sm font-medium">{dish}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recipes Grid */}
          <div className="lg:col-span-2">
            <h2 className="font-display font-bold text-brand-brown text-2xl mb-6">
              Recipes from {selectedRegion.name}
            </h2>
            {regionRecipes.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-6">
                {regionRecipes.map(recipe => (
                  <RecipeCard key={recipe.id} recipe={recipe} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-white rounded-2xl border border-orange-100">
                <div className="text-5xl mb-3">{selectedRegion.emoji}</div>
                <h3 className="text-xl font-display font-bold text-brand-brown mb-2">
                  Recipes Coming Soon!
                </h3>
                <p className="text-brand-brown-light text-sm max-w-xs mx-auto">
                  We're curating authentic {selectedRegion.name} recipes. Check back soon for mouth-watering dishes!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
