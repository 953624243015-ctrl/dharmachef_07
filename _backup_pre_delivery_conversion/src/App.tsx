import React, { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import Layout from './components/layout/Layout'
import { PageLoader } from './components/ui/LoadingSpinner'

// Lazy-load pages for code splitting
const Home = lazy(() => import('./pages/Home'))
const RecipeGenerator = lazy(() => import('./pages/RecipeGenerator'))
const VoiceChef = lazy(() => import('./pages/VoiceChef'))
const PhotoRecipe = lazy(() => import('./pages/PhotoRecipe'))
const HealthyFoods = lazy(() => import('./pages/HealthyFoods'))
const MealPlanner = lazy(() => import('./pages/MealPlanner'))
const RegionalRecipes = lazy(() => import('./pages/RegionalRecipes'))
const Substitution = lazy(() => import('./pages/Substitution'))
const GroceryAssistant = lazy(() => import('./pages/GroceryAssistant'))
const Profile = lazy(() => import('./pages/Profile'))
const About = lazy(() => import('./pages/About'))
const Auth = lazy(() => import('./pages/Auth'))
const RecipeDetail = lazy(() => import('./pages/RecipeDetail'))
const NotFound = lazy(() => import('./pages/NotFound'))

function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public Routes with Layout */}
        <Route path="/" element={<Layout><Home /></Layout>} />
        <Route path="/recipes" element={<Layout><RecipeGenerator /></Layout>} />
        <Route path="/recipes/:id" element={<Layout><RecipeDetail /></Layout>} />
        <Route path="/voice-chef" element={<Layout><VoiceChef /></Layout>} />
        <Route path="/photo-recipe" element={<Layout><PhotoRecipe /></Layout>} />
        <Route path="/healthy" element={<Layout><HealthyFoods /></Layout>} />
        <Route path="/meal-planner" element={<Layout><MealPlanner /></Layout>} />
        <Route path="/regional" element={<Layout><RegionalRecipes /></Layout>} />
        <Route path="/substitution" element={<Layout><Substitution /></Layout>} />
        <Route path="/grocery" element={<Layout><GroceryAssistant /></Layout>} />
        <Route path="/profile" element={<Layout><Profile /></Layout>} />
        <Route path="/about" element={<Layout><About /></Layout>} />

        {/* Auth Routes (no footer) */}
        <Route path="/login" element={<Layout hideFooter><Auth mode="login" /></Layout>} />
        <Route path="/signup" element={<Layout hideFooter><Auth mode="signup" /></Layout>} />

        {/* Fallback */}
        <Route path="*" element={<Layout><NotFound /></Layout>} />
      </Routes>
    </Suspense>
  )
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  )
}
