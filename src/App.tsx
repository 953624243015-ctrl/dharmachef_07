import React, { Suspense, lazy, type ReactNode } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom'
import { AppProvider, useApp } from './context/AppContext'
import Layout from './components/layout/Layout'
import { PageLoader } from './components/ui/LoadingSpinner'

// ── Delivery platform pages ──
const Home = lazy(() => import('./pages/Home'))
const Menu = lazy(() => import('./pages/Menu'))
const FoodDetail = lazy(() => import('./pages/FoodDetail'))
const Cart = lazy(() => import('./pages/Cart'))
const Checkout = lazy(() => import('./pages/Checkout'))
const Orders = lazy(() => import('./pages/Orders'))
const OrderTracking = lazy(() => import('./pages/OrderTracking'))
const Profile = lazy(() => import('./pages/Profile'))
const Auth = lazy(() => import('./pages/Auth'))
const About = lazy(() => import('./pages/About'))
const NotFound = lazy(() => import('./pages/NotFound'))

// ── Admin dashboard pages ──
const AdminLogin = lazy(() => import('./pages/AdminLogin'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const AdminFoods = lazy(() => import('./pages/AdminFoods'))

// ── Preserved Chef Dharma cooking-tool pages ──
const ChefRecipeGenerator = lazy(() => import('./pages/chef/RecipeGenerator'))
const ChefRecipeDetail = lazy(() => import('./pages/chef/RecipeDetail'))
const ChefVoiceChef = lazy(() => import('./pages/chef/VoiceChef'))
const ChefPhotoRecipe = lazy(() => import('./pages/chef/PhotoRecipe'))
const ChefHealthyFoods = lazy(() => import('./pages/chef/HealthyFoods'))
const ChefRegionalRecipes = lazy(() => import('./pages/chef/RegionalRecipes'))
const ChefSubstitution = lazy(() => import('./pages/chef/Substitution'))
const ChefGroceryAssistant = lazy(() => import('./pages/chef/GroceryAssistant'))
const ChefMealPlanner = lazy(() => import('./pages/chef/MealPlanner'))

function Guard({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { authUser, authReady, isAdmin } = useApp()
  const location = useLocation()
  if (!authReady) return <PageLoader message="Checking your session..." />
  const ok = admin ? isAdmin : !!authUser
  if (!ok) {
    return <Navigate to={admin ? '/admin/login' : '/login'} state={{ from: location.pathname }} replace />
  }
  return <>{children}</>
}

/** Keeps legacy Chef Dharma URLs working after the delivery conversion (query preserved). */
function LegacyChefRedirect({ to }: { to: string }) {
  const location = useLocation()
  return <Navigate to={{ pathname: to, search: location.search }} replace />
}
function LegacyChefDetailRedirect() {
  const { id } = useParams<{ id: string }>()
  return <Navigate to={`/chef/recipes/${id ?? ''}`} replace />
}

function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public customer routes */}
        <Route path="/" element={<Layout><Home /></Layout>} />
        <Route path="/menu" element={<Layout><Menu /></Layout>} />
        <Route path="/food/:id" element={<Layout><FoodDetail /></Layout>} />
        <Route path="/cart" element={<Layout><Cart /></Layout>} />
        <Route path="/about" element={<Layout><About /></Layout>} />
        <Route path="/login" element={<Layout hideFooter><Auth mode="login" /></Layout>} />
        <Route path="/signup" element={<Layout hideFooter><Auth mode="signup" /></Layout>} />

        {/* Signed-in customer routes */}
        <Route path="/checkout" element={<Layout><Guard><Checkout /></Guard></Layout>} />
        <Route path="/orders" element={<Layout><Guard><Orders /></Guard></Layout>} />
        <Route path="/orders/:id" element={<Layout><Guard><OrderTracking /></Guard></Layout>} />
        <Route path="/profile" element={<Layout><Guard><Profile /></Guard></Layout>} />

        {/* Admin routes */}
        <Route path="/admin/login" element={<Layout hideFooter><AdminLogin /></Layout>} />
        <Route path="/admin" element={<Layout hideFooter><Guard admin><AdminDashboard /></Guard></Layout>} />
        <Route path="/admin/foods" element={<Layout hideFooter><Guard admin><AdminFoods /></Guard></Layout>} />

        {/* Preserved Chef Dharma tool routes */}
        <Route path="/chef/recipes" element={<Layout><ChefRecipeGenerator /></Layout>} />
        <Route path="/chef/recipes/:id" element={<Layout><ChefRecipeDetail /></Layout>} />
        <Route path="/chef/voice-chef" element={<Layout><ChefVoiceChef /></Layout>} />
        <Route path="/chef/photo-recipe" element={<Layout><ChefPhotoRecipe /></Layout>} />
        <Route path="/chef/healthy" element={<Layout><ChefHealthyFoods /></Layout>} />
        <Route path="/chef/regional" element={<Layout><ChefRegionalRecipes /></Layout>} />
        <Route path="/chef/substitution" element={<Layout><ChefSubstitution /></Layout>} />
        <Route path="/chef/grocery" element={<Layout><ChefGroceryAssistant /></Layout>} />
        <Route path="/chef/meal-planner" element={<Layout><ChefMealPlanner /></Layout>} />

        {/* Legacy Chef Dharma URLs → preserved pages */}
        <Route path="/recipes" element={<LegacyChefRedirect to="/chef/recipes" />} />
        <Route path="/recipes/:id" element={<LegacyChefDetailRedirect />} />
        <Route path="/voice-chef" element={<LegacyChefRedirect to="/chef/voice-chef" />} />
        <Route path="/photo-recipe" element={<LegacyChefRedirect to="/chef/photo-recipe" />} />
        <Route path="/healthy" element={<LegacyChefRedirect to="/chef/healthy" />} />
        <Route path="/regional" element={<LegacyChefRedirect to="/chef/regional" />} />
        <Route path="/substitution" element={<LegacyChefRedirect to="/chef/substitution" />} />
        <Route path="/grocery" element={<LegacyChefRedirect to="/chef/grocery" />} />
        <Route path="/meal-planner" element={<LegacyChefRedirect to="/chef/meal-planner" />} />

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
