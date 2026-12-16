import React, { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import type { User, Recipe, ShoppingList, ChatMessage, VoiceLanguage } from '../types'

interface AppContextValue {
  // Auth
  user: User | null
  isAuthenticated: boolean
  login: (user: User) => void
  logout: () => void

  // Recipes
  savedRecipes: Recipe[]
  saveRecipe: (recipe: Recipe) => void
  unsaveRecipe: (id: string) => void
  isRecipeSaved: (id: string) => boolean

  // Current recipe (for voice chef / timer)
  currentRecipe: Recipe | null
  setCurrentRecipe: (recipe: Recipe | null) => void
  currentStep: number
  setCurrentStep: (step: number) => void

  // Voice
  voiceLanguage: VoiceLanguage
  setVoiceLanguage: (lang: VoiceLanguage) => void
  isVoicePlaying: boolean
  setIsVoicePlaying: (playing: boolean) => void

  // Shopping
  shoppingLists: ShoppingList[]
  addShoppingList: (list: ShoppingList) => void

  // Chat
  chatMessages: ChatMessage[]
  addChatMessage: (msg: ChatMessage) => void
  clearChat: () => void

  // UI
  isChatOpen: boolean
  setChatOpen: (open: boolean) => void
  isLoading: boolean
  setLoading: (loading: boolean) => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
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

  const login = useCallback((u: User) => setUser(u), [])
  const logout = useCallback(() => setUser(null), [])

  const saveRecipe = useCallback((recipe: Recipe) => {
    setSavedRecipes(prev => {
      if (prev.find(r => r.id === recipe.id)) return prev
      return [...prev, { ...recipe, isSaved: true }]
    })
  }, [])

  const unsaveRecipe = useCallback((id: string) => {
    setSavedRecipes(prev => prev.filter(r => r.id !== id))
  }, [])

  const isRecipeSaved = useCallback((id: string) => {
    return savedRecipes.some(r => r.id === id)
  }, [savedRecipes])

  const addShoppingList = useCallback((list: ShoppingList) => {
    setShoppingLists(prev => [...prev, list])
  }, [])

  const addChatMessage = useCallback((msg: ChatMessage) => {
    setChatMessages(prev => [...prev, msg])
  }, [])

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
