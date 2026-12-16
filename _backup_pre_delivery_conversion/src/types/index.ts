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
