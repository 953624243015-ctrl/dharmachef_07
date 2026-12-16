import React, { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react'
import type {
  User, Recipe, ShoppingList, ChatMessage, VoiceLanguage,
  AuthUser, AdminUser, CartView, FoodItem,
} from '../types'
import type { CustomizationChoice } from '../types/customization'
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
  addToCart: (food: FoodItem, qty?: number, customization?: CustomizationChoice | null) => Promise<void>
  addToCartCustomized: (food: FoodItem, qty: number, customization: CustomizationChoice | null) => Promise<void>
  setCartQty: (foodId: string, qty: number, custKey?: string) => Promise<void>
  removeCartLine: (foodId: string, custKey?: string) => Promise<void>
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

  const persistCart = useCallback(async (
    items: { foodId: string; qty: number; customization?: CustomizationChoice | null; custKey?: string }[],
  ) => {
    setCartBusy(true)
    try {
      setCart(await apiSaveCart(items))
    } finally {
      setCartBusy(false)
    }
  }, [])

  // Simple add (no customization) — keeps backward compat with FoodCard quick-add
  const addToCart = useCallback(async (food: FoodItem, qty = 1, customization: CustomizationChoice | null = null) => {
    const current = cart?.items ?? []
    const custKey = customization ? JSON.stringify(customization.chosen.map(c => c.optionId).sort()) : ''
    const existing = current.find(l => l.foodId === food.id && (l.custKey ?? '') === custKey)
    const next = current
      .filter(l => !(l.foodId === food.id && (l.custKey ?? '') === custKey))
      .map(l => ({ foodId: l.foodId, qty: l.qty, customization: l.customization ?? null, custKey: l.custKey ?? '' }))
    next.push({ foodId: food.id, qty: Math.min((existing?.qty ?? 0) + qty, 20), customization, custKey })
    await persistCart(next)
  }, [cart, persistCart])

  // Add with customization chosen on FoodDetail page
  const addToCartCustomized = useCallback(async (food: FoodItem, qty: number, customization: CustomizationChoice | null) => {
    await addToCart(food, qty, customization)
  }, [addToCart])

  const setCartQty = useCallback(async (foodId: string, qty: number, custKey = '') => {
    const current = cart?.items ?? []
    let next = current.map(l => ({
      foodId: l.foodId, qty: l.qty,
      customization: l.customization ?? null, custKey: l.custKey ?? '',
    }))
    if (qty <= 0) {
      next = next.filter(l => !(l.foodId === foodId && l.custKey === custKey))
    } else {
      const idx = next.findIndex(l => l.foodId === foodId && l.custKey === custKey)
      if (idx >= 0) next[idx] = { ...next[idx], qty: Math.min(qty, 20) }
    }
    await persistCart(next)
  }, [cart, persistCart])

  const removeCartLine = useCallback(async (foodId: string, custKey = '') => {
    await setCartQty(foodId, 0, custKey)
  }, [setCartQty])

  const authLogin = useCallback((u: AuthUser) => setAuthUser(u), [])
  const authLogout = useCallback(() => {
    clearSession(); setAuthUser(null); setCart(null)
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
      addToCart, addToCartCustomized, setCartQty, removeCartLine,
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
