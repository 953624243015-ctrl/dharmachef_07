import React, { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react'
import type {
  User, Recipe, ShoppingList, ChatMessage, VoiceLanguage,
  AuthUser, AdminUser, CartView, FoodItem,
} from '../types'
import {
  apiMe, apiGetCart, apiSaveCart, clearSession, getToken, getRole,
} from '../services/api'

interface AppContextValue {
  // ── Legacy chef-tool state (kept for /chef/* pages) ──
  user: User | null
  isAuthenticated: boolean
  login: (user: User) => void
  logout: () => void
  savedRecipes: Recipe[]
  saveRecipe: (recipe: Recipe) => void
  unsaveRecipe: (id: string) => void
  isRecipeSaved: (id: string) => boolean
  currentRecipe: Recipe | null
  setCurrentRecipe: (recipe: Recipe | null) => void
  currentStep: number
  setCurrentStep: (step: number) => void
  voiceLanguage: VoiceLanguage
  setVoiceLanguage: (lang: VoiceLanguage) => void
  isVoicePlaying: boolean
  setIsVoicePlaying: (playing: boolean) => void
  shoppingLists: ShoppingList[]
  addShoppingList: (list: ShoppingList) => void
  chatMessages: ChatMessage[]
  addChatMessage: (msg: ChatMessage) => void
  clearChat: () => void
  isChatOpen: boolean
  setChatOpen: (open: boolean) => void
  isLoading: boolean
  setLoading: (loading: boolean) => void

  // ── Delivery platform state (backend-backed) ──
  authUser: AuthUser | null
  authReady: boolean
  authLogin: (user: AuthUser) => void
  authLogout: () => void
  isAdmin: boolean
  admin: AdminUser | null
  adminLogin: (admin: AdminUser) => void
  adminLogout: () => void
  cart: CartView | null
  cartCount: number
  cartBusy: boolean
  loadCart: () => Promise<void>
  addToCart: (food: FoodItem, qty?: number) => Promise<void>
  setCartQty: (foodId: string, qty: number) => Promise<void>
  clearCartState: () => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  // legacy chef state
  const [user, setUser] = useState<User | null>(null)
  const [savedRecipes, setSavedRecipes] = useState<Recipe[]>([])
  const [currentRecipe, setCurrentRecipe] = useState<Recipe | null>(null)
  const [currentStep, setCurrentStep] = useState(0)
  const [voiceLanguage, setVoiceLanguage] = useState<VoiceLanguage>('tamil')
  const [isVoicePlaying, setIsVoicePlaying] = useState(false)
  const [shoppingLists, setShoppingLists] = useState<ShoppingList[]>([])
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [isChatOpen, setChatOpen] = useState(false)
  const [isLoading, setLoading] = useState(false)

  // delivery state
  const [authUser, setAuthUser] = useState<AuthUser | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [admin, setAdmin] = useState<AdminUser | null>(null)
  const [cart, setCart] = useState<CartView | null>(null)
  const [cartBusy, setCartBusy] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function boot() {
      try {
        if (getToken() && getRole() === 'user') {
          const me = await apiMe()
          if (!cancelled) setAuthUser(me)
        } else if (getToken() && getRole() === 'admin') {
          if (!cancelled) setAdmin({ id: '', name: 'Admin', email: '' })
        }
      } catch {
        clearSession()
      } finally {
        if (!cancelled) setAuthReady(true)
      }
    }
    boot()
    return () => { cancelled = true }
  }, [])

  const loadCart = useCallback(async () => {
    if (!getToken() || getRole() !== 'user') { setCart(null); return }
    setCartBusy(true)
    try {
      setCart(await apiGetCart())
    } catch {
      setCart(null)
    } finally {
      setCartBusy(false)
    }
  }, [])

  useEffect(() => {
    if (authUser) void loadCart()
    else setCart(null)
  }, [authUser, loadCart])

  const persistCart = useCallback(async (items: { foodId: string; qty: number }[]) => {
    setCartBusy(true)
    try {
      setCart(await apiSaveCart(items))
    } finally {
      setCartBusy(false)
    }
  }, [])

  const addToCart = useCallback(async (food: FoodItem, qty = 1) => {
    const current = cart?.items ?? []
    const next = current
      .filter(l => l.foodId !== food.id)
      .map(l => ({ foodId: l.foodId, qty: l.qty }))
    const existing = current.find(l => l.foodId === food.id)
    next.push({ foodId: food.id, qty: Math.min((existing?.qty ?? 0) + qty, 20) })
    await persistCart(next)
  }, [cart, persistCart])

  const setCartQty = useCallback(async (foodId: string, qty: number) => {
    const current = cart?.items ?? []
    let next = current.map(l => ({ foodId: l.foodId, qty: l.qty }))
    if (qty <= 0) next = next.filter(l => l.foodId !== foodId)
    else next = next.map(l => (l.foodId === foodId ? { foodId: l.foodId, qty: Math.min(qty, 20) } : l))
    await persistCart(next)
  }, [cart, persistCart])

  const authLogin = useCallback((u: AuthUser) => setAuthUser(u), [])
  const authLogout = useCallback(() => {
    clearSession()
    setAuthUser(null)
    setCart(null)
  }, [])
  const adminLogin = useCallback((a: AdminUser) => { setAdmin(a); setAuthUser(null) }, [])
  const adminLogout = useCallback(() => { clearSession(); setAdmin(null) }, [])

  const cartCount = cart?.items.reduce((s, i) => s + i.qty, 0) ?? 0

  // legacy chef callbacks
  const login = useCallback((u: User) => setUser(u), [])
  const logout = useCallback(() => setUser(null), [])
  const saveRecipe = useCallback((recipe: Recipe) => {
    setSavedRecipes(prev => prev.find(r => r.id === recipe.id) ? prev : [...prev, { ...recipe, isSaved: true }])
  }, [])
  const unsaveRecipe = useCallback((id: string) => setSavedRecipes(prev => prev.filter(r => r.id !== id)), [])
  const isRecipeSaved = useCallback((id: string) => savedRecipes.some(r => r.id === id), [savedRecipes])
  const addShoppingList = useCallback((list: ShoppingList) => setShoppingLists(prev => [...prev, list]), [])
  const addChatMessage = useCallback((msg: ChatMessage) => setChatMessages(prev => [...prev, msg]), [])
  const clearChat = useCallback(() => setChatMessages([]), [])

  return (
    <AppContext.Provider value={{
      user, isAuthenticated: !!user, login, logout,
      savedRecipes, saveRecipe, unsaveRecipe, isRecipeSaved,
      currentRecipe, setCurrentRecipe, currentStep, setCurrentStep,
      voiceLanguage, setVoiceLanguage,
      isVoicePlaying, setIsVoicePlaying,
      shoppingLists, addShoppingList,
      chatMessages, addChatMessage, clearChat,
      isChatOpen, setChatOpen,
      isLoading, setLoading,
      authUser, authReady, authLogin, authLogout,
      isAdmin: !!admin, admin, adminLogin, adminLogout,
      cart, cartCount, cartBusy, loadCart,
      addToCart, setCartQty,
      clearCartState: () => setCart(null),
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
