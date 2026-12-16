// ─── User ────────────────────────────────────────────────────────────────────

export interface User {
  id: string
  name: string
  email: string
  avatar?: string
  dietaryPreference: DietaryPreference
  favoriteCuisines: string[]
  preferredLanguage: VoiceLanguage
  savedRecipes: string[]
  mealPlans: MealPlan[]
  cookingHistory: CookingHistoryEntry[]
  createdAt: string
}

export type DietaryPreference = 'vegetarian' | 'vegan' | 'non-vegetarian' | 'eggetarian'

export type VoiceLanguage = 'tamil' | 'english' | 'tanglish'

// ─── Recipe ──────────────────────────────────────────────────────────────────

export interface Recipe {
  id: string
  name: string
  nameTamil?: string
  description: string
  image?: string
  prepTime: number        // minutes
  cookTime: number        // minutes
  difficulty: 'Easy' | 'Medium' | 'Hard'
  servings: number
  cuisine: string
  region?: string
  category: string
  tags: string[]
  ingredients: RecipeIngredient[]
  steps: CookingStep[]
  utensils: string[]
  tips: string[]
  nutrition: NutritionInfo
  allergens: string[]
  dietaryFlags: DietaryPreference[]
  isSaved?: boolean
  createdAt?: string
}

export interface RecipeIngredient {
  name: string
  quantity: string
  unit?: string
  optional?: boolean
  substitute?: IngredientSubstitute[]
}

export interface CookingStep {
  stepNumber: number
  instruction: string
  instructionTamil: string
  timer?: number          // seconds
  tip?: string
}

export interface NutritionInfo {
  calories: number
  protein: number         // grams
  carbohydrates: number   // grams
  fat: number             // grams
  fiber: number           // grams
  disclaimer: string
}

// ─── Ingredient Substitution ─────────────────────────────────────────────────

export interface IngredientSubstitute {
  name: string
  quantity: string
  note: string
  tasteEffect: string
}

// ─── Meal Plan ───────────────────────────────────────────────────────────────

export interface MealPlan {
  id: string
  weekStartDate: string
  preferences: MealPlanPreferences
  days: DayMealPlan[]
}

export interface MealPlanPreferences {
  diet: DietaryPreference
  budget: 'low' | 'medium' | 'high'
  targetCalories: number
  cuisine: string[]
  maxCookTime: number     // minutes
}

export interface DayMealPlan {
  day: string
  breakfast: MealSlot
  lunch: MealSlot
  dinner: MealSlot
}

export interface MealSlot {
  recipeName: string
  calories: number
  prepTime: number
  image?: string
}

// ─── Chat ────────────────────────────────────────────────────────────────────

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  language: VoiceLanguage
  timestamp: string
}

// ─── Shopping ────────────────────────────────────────────────────────────────

export interface ShoppingItem {
  id: string
  name: string
  quantity: string
  unit?: string
  category: string
  checked: boolean
}

export interface ShoppingList {
  id: string
  recipeId?: string
  items: ShoppingItem[]
  createdAt: string
}

// ─── Cooking History ─────────────────────────────────────────────────────────

export interface CookingHistoryEntry {
  id: string
  recipeId: string
  recipeName: string
  cookedAt: string
  rating?: number
}

// ─── Health ──────────────────────────────────────────────────────────────────

export type HealthGoal =
  | 'high-protein'
  | 'weight-management'
  | 'low-calorie'
  | 'vegetarian'
  | 'vegan'
  | 'muscle-building'
  | 'healthy-breakfast'
  | 'healthy-dinner'

// ─── Regional ────────────────────────────────────────────────────────────────

export interface RegionalCuisine {
  id: string
  name: string
  emoji: string
  state: string
  description: string
  popularDishes: string[]
  recipes: Recipe[]
}

// ─── AI API ──────────────────────────────────────────────────────────────────

export interface RecipeGenerationRequest {
  ingredients: string[]
  dietaryPreference?: DietaryPreference
  cuisine?: string
  servings?: number
  maxCookTime?: number
}

export interface VisionDetectionResult {
  detectedIngredients: string[]
  confidence: number
  imageDescription: string
}

export interface TTSRequest {
  text: string
  language: VoiceLanguage
  rate?: number
  pitch?: number
}

// ─── Food Delivery domain (backend-backed) ──────────────────────────────────

export interface Category {
  id: string
  name: string
  emoji: string
  image: string | null
}

export interface FoodItem {
  id: string
  name: string
  description: string
  price: number
  category: string
  restaurant: string
  image: string | null
  veg: boolean
  available: boolean
  prepTime?: number
  tags?: string[]
  avgRating?: number | null
  reviewCount?: number
}

export interface CartLine {
  foodId: string
  name: string
  price: number
  image: string | null
  veg: boolean
  restaurant: string
  qty: number
  lineTotal: number
  available: boolean
  customization?: import('./customization').CustomizationChoice | null
  custKey?: string
}

export interface CartView {
  items: CartLine[]
  subtotal: number
  deliveryFee: number
  total: number
}

export type DeliveryOrderStatus =
  | 'PLACED' | 'CONFIRMED' | 'PREPARING' | 'READY'
  | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED'

export interface OrderSnapshotItem {
  foodId: string
  name: string
  price: number
  qty: number
  lineTotal: number
  image: string | null
  veg: boolean
  addOnTotal?: number
  customization?: import('./customization').CustomizationChoice | null
}

export interface OrderHistoryEntry {
  status: DeliveryOrderStatus
  label: string
  at: string
  by: string
  note: string
}

export interface DeliveryOrder {
  id: string
  code: string
  status: DeliveryOrderStatus
  statusLabel: string
  userId: string
  customer: { id: string; name: string; email: string; phone: string }
  address: { label: string; line1: string; city: string; pincode: string }
  items: OrderSnapshotItem[]
  subtotal: number
  deliveryFee: number
  total: number
  placedAt: string
  etaMinutes: number
  etaAt: string | null
  cancelledAt: string | null
  cancelReason: string
  history: OrderHistoryEntry[]
  trackingMode: 'demo'
}

export interface Address {
  id: string
  userId: string
  label: string
  line1: string
  city: string
  pincode: string
  phone: string
}

export interface Review {
  id: string
  foodId: string
  foodName?: string
  userId: string
  userName: string
  rating: number
  text: string
  createdAt: string
  updatedAt: string | null
}

export interface AuthUser {
  id: string
  name: string
  email: string
  phone: string
  createdAt: string
}

export interface AdminUser {
  id: string
  name: string
  email: string
}

export interface AdminStats {
  totalOrders: number
  activeOrders: number
  completedOrders: number
  cancelledOrders: number
  revenue: number
  customers: number
  foodItems: number
  byStatus: Record<string, number>
  reviewCount: number
  averageRating: number | null
  topFoods: { id: string; name: string; avgRating: number; reviewCount: number }[]
}

export interface AdminCustomer {
  id: string
  name: string
  email: string
  phone: string
  createdAt: string
  orderCount: number
  totalSpend: number
}
