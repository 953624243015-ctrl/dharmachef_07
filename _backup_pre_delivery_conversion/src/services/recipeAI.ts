/**
 * Recipe AI Service
 * Architecture layer for AI recipe generation.
 * Currently returns rich mock data for demo.
 * Replace generateRecipeFromAI() with your LLM API call (OpenAI, Gemini, etc.)
 */

import type { Recipe, RecipeGenerationRequest } from '../types'

// ─── Mock recipe database ─────────────────────────────────────────────────────

const MOCK_RECIPES: Recipe[] = [
  {
    id: 'egg-tomato-masala',
    name: 'Egg Tomato Masala',
    nameTamil: 'முட்டை தக்காளி மசாலா',
    description: 'A rich and spicy South Indian egg curry cooked with tomatoes, onions and aromatic spices.',
    image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800&q=80',
    prepTime: 10,
    cookTime: 20,
    difficulty: 'Easy',
    servings: 2,
    cuisine: 'South Indian',
    region: 'Tamil Nadu',
    category: 'Curry',
    tags: ['egg', 'spicy', 'quick', 'protein-rich'],
    allergens: ['egg'],
    dietaryFlags: ['eggetarian'],
    ingredients: [
      { name: 'Eggs', quantity: '4', unit: 'nos' },
      { name: 'Tomatoes', quantity: '3', unit: 'medium', substitute: [{ name: 'Canned tomatoes', quantity: '1 cup', note: 'Use drained', tasteEffect: 'Slightly less tangy' }] },
      { name: 'Onion', quantity: '2', unit: 'medium' },
      { name: 'Ginger-garlic paste', quantity: '1', unit: 'tbsp' },
      { name: 'Red chilli powder', quantity: '1.5', unit: 'tsp' },
      { name: 'Coriander powder', quantity: '1', unit: 'tsp' },
      { name: 'Turmeric powder', quantity: '0.5', unit: 'tsp' },
      { name: 'Garam masala', quantity: '0.5', unit: 'tsp' },
      { name: 'Oil', quantity: '3', unit: 'tbsp', substitute: [{ name: 'Ghee', quantity: '2 tbsp', note: 'Adds richness', tasteEffect: 'Richer, more aromatic' }] },
      { name: 'Salt', quantity: 'to taste' },
      { name: 'Fresh coriander', quantity: 'for garnish', optional: true },
      { name: 'Curry leaves', quantity: '8-10', unit: 'leaves', optional: true },
    ],
    steps: [
      { stepNumber: 1, instruction: 'Boil eggs for 8 minutes until hard-boiled. Peel and make small slits.', instructionTamil: 'முட்டைகளை 8 நிமிடம் வேக வைத்து தோல் உரித்து சிறு கீறல்கள் போடுங்கள்.', tip: 'Making slits helps the masala absorb into the egg.' },
      { stepNumber: 2, instruction: 'Heat oil in a pan. Add onions and fry until golden brown.', instructionTamil: 'கடாயில் எண்ணெய் சூடாக்கி வெங்காயம் பொன்னிறமாக வதக்குங்கள்.', timer: 180 },
      { stepNumber: 3, instruction: 'Add ginger-garlic paste and cook for 2 minutes until raw smell goes.', instructionTamil: 'இஞ்சி பூண்டு விழுது சேர்த்து 2 நிமிடம் வதக்குங்கள்.', timer: 120 },
      { stepNumber: 4, instruction: 'Add tomatoes, red chilli powder, coriander powder, turmeric and salt. Cook until tomatoes are mushy.', instructionTamil: 'தக்காளி, மிளகாய் தூள், மல்லி தூள், மஞ்சள் தூள், உப்பு சேர்த்து தக்காளி நன்கு வெந்து மசையும் வரை கிளறுங்கள்.', timer: 300 },
      { stepNumber: 5, instruction: 'Add eggs and gently mix. Simmer for 5 minutes.', instructionTamil: 'முட்டைகளை சேர்த்து மெதுவாக கலந்து 5 நிமிடம் குறைந்த தீயில் வேக விடுங்கள்.', timer: 300 },
      { stepNumber: 6, instruction: 'Add garam masala and garnish with fresh coriander. Serve hot!', instructionTamil: 'கரம் மசாலா சேர்த்து கொத்தமல்லியால் அலங்கரித்து சூடாக பரிமாறுங்கள்!', tip: 'Pairs beautifully with chapati or rice.' },
    ],
    utensils: ['Kadai / Pan', 'Spatula', 'Cutting board', 'Knife', 'Mixing bowl'],
    tips: [
      'Fry the eggs lightly in oil before adding to masala for extra flavour.',
      'Add a pinch of sugar to balance the tanginess of tomatoes.',
      'For a richer gravy, add 2 tbsp of coconut milk at the end.',
    ],
    nutrition: {
      calories: 285,
      protein: 18,
      carbohydrates: 12,
      fat: 19,
      fiber: 3,
      disclaimer: 'Nutritional values are approximate estimates. Consult a dietitian for precise dietary advice.',
    },
  },
  {
    id: 'dal-tadka',
    name: 'Dal Tadka',
    nameTamil: 'தால் தட்கா',
    description: 'Comforting yellow lentil curry with a sizzling tempering of ghee, cumin and garlic.',
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&q=80',
    prepTime: 15,
    cookTime: 30,
    difficulty: 'Easy',
    servings: 4,
    cuisine: 'North Indian',
    region: 'Punjab',
    category: 'Dal',
    tags: ['dal', 'vegetarian', 'protein', 'comfort food'],
    allergens: [],
    dietaryFlags: ['vegetarian', 'vegan'],
    ingredients: [
      { name: 'Toor dal (Yellow lentils)', quantity: '1', unit: 'cup' },
      { name: 'Onion', quantity: '1', unit: 'large' },
      { name: 'Tomatoes', quantity: '2', unit: 'medium' },
      { name: 'Green chillies', quantity: '2', unit: 'nos' },
      { name: 'Ginger', quantity: '1', unit: 'inch piece' },
      { name: 'Garlic', quantity: '4', unit: 'cloves' },
      { name: 'Ghee', quantity: '2', unit: 'tbsp', substitute: [{ name: 'Oil', quantity: '2 tbsp', note: 'Less aromatic', tasteEffect: 'Less rich' }] },
      { name: 'Cumin seeds', quantity: '1', unit: 'tsp' },
      { name: 'Turmeric', quantity: '0.5', unit: 'tsp' },
      { name: 'Red chilli powder', quantity: '1', unit: 'tsp' },
      { name: 'Coriander powder', quantity: '1', unit: 'tsp' },
      { name: 'Salt', quantity: 'to taste' },
    ],
    steps: [
      { stepNumber: 1, instruction: 'Wash toor dal thoroughly. Pressure cook with 2.5 cups water, turmeric and salt for 3 whistles.', instructionTamil: 'தூர் தாளை நன்றாக கழுவுங்கள். 2.5 கப் தண்ணீர், மஞ்சள் தூள், உப்புடன் 3 விசில் வரும் வரை குக்கரில் வேக வையுங்கள்.' },
      { stepNumber: 2, instruction: 'Mash the cooked dal to a smooth consistency and set aside.', instructionTamil: 'வெந்த தாளை நன்கு மசித்து வைக்கவும்.' },
      { stepNumber: 3, instruction: 'In a pan, heat ghee. Add cumin seeds and let them splutter.', instructionTamil: 'கடாயில் நெய் சூடாக்கி சீரகம் பொரியும் வரை காத்திருங்கள்.' },
      { stepNumber: 4, instruction: 'Add garlic, ginger and green chillies. Sauté for 1 minute.', instructionTamil: 'பூண்டு, இஞ்சி, பச்சை மிளகாய் சேர்த்து 1 நிமிடம் வதக்குங்கள்.' },
      { stepNumber: 5, instruction: 'Add onions and fry until golden. Then add tomatoes with spices.', instructionTamil: 'வெங்காயம் பொன்னிறமாக வதக்கி தக்காளி, மசாலா சேர்க்கவும்.', timer: 240 },
      { stepNumber: 6, instruction: 'Pour in the mashed dal, adjust consistency with water and simmer for 10 minutes.', instructionTamil: 'மசித்த தாளை ஊற்றி தேவையான தண்ணீர் சேர்த்து 10 நிமிடம் கொதிக்க விடுங்கள்.', timer: 600 },
    ],
    utensils: ['Pressure cooker', 'Pan', 'Ladle', 'Knife', 'Cutting board'],
    tips: ['Do a final tadka with dry red chillies for extra flavour.', 'Add a squeeze of lemon before serving.'],
    nutrition: { calories: 220, protein: 14, carbohydrates: 32, fat: 7, fiber: 8, disclaimer: 'Approximate values only.' },
  },
  {
    id: 'chicken-chettinad',
    name: 'Chicken Chettinad',
    nameTamil: 'செட்டிநாடு கோழி கறி',
    description: 'The iconic spicy chicken curry from the Chettinad region of Tamil Nadu, packed with whole spices.',
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=800&q=80',
    prepTime: 20,
    cookTime: 45,
    difficulty: 'Medium',
    servings: 4,
    cuisine: 'Chettinad',
    region: 'Tamil Nadu',
    category: 'Curry',
    tags: ['chicken', 'spicy', 'chettinad', 'non-veg'],
    allergens: [],
    dietaryFlags: ['non-vegetarian'],
    ingredients: [
      { name: 'Chicken', quantity: '750g', unit: 'pieces' },
      { name: 'Onions', quantity: '3', unit: 'large' },
      { name: 'Tomatoes', quantity: '2', unit: 'medium' },
      { name: 'Ginger-garlic paste', quantity: '2', unit: 'tbsp' },
      { name: 'Chettinad masala powder', quantity: '2', unit: 'tbsp' },
      { name: 'Fennel seeds', quantity: '1', unit: 'tsp' },
      { name: 'Kalpasi (stone flower)', quantity: '2', unit: 'pieces', optional: true },
      { name: 'Curry leaves', quantity: '15', unit: 'leaves' },
      { name: 'Coconut', quantity: '0.5', unit: 'cup, grated' },
      { name: 'Oil', quantity: '4', unit: 'tbsp' },
      { name: 'Salt', quantity: 'to taste' },
    ],
    steps: [
      { stepNumber: 1, instruction: 'Marinate chicken with turmeric, red chilli powder and salt for 30 minutes.', instructionTamil: 'கோழியை மஞ்சள், மிளகாய் தூள், உப்புடன் 30 நிமிடம் ஊற வையுங்கள்.' },
      { stepNumber: 2, instruction: 'Grind coconut, fennel seeds into a smooth paste.', instructionTamil: 'தேங்காய், பெருஞ்சீரகம் நைஸாக அரையுங்கள்.' },
      { stepNumber: 3, instruction: 'Heat oil, add whole spices, curry leaves and onions. Fry until golden.', instructionTamil: 'எண்ணெய் சூடாக்கி முழு மசாலா, கறிவேப்பிலை, வெங்காயம் பொன்னிறமாக வதக்குங்கள்.', timer: 360 },
      { stepNumber: 4, instruction: 'Add ginger-garlic paste, tomatoes and Chettinad masala. Cook until oil separates.', instructionTamil: 'இஞ்சி பூண்டு விழுது, தக்காளி, செட்டிநாடு மசாலா சேர்த்து எண்ணெய் பிரியும் வரை வேக விடுங்கள்.', timer: 480 },
      { stepNumber: 5, instruction: 'Add marinated chicken and cook on high heat for 5 minutes.', instructionTamil: 'ஊறிய கோழியை சேர்த்து அதிக தீயில் 5 நிமிடம் வதக்குங்கள்.', timer: 300 },
      { stepNumber: 6, instruction: 'Add coconut paste and water. Cook covered for 20 minutes.', instructionTamil: 'தேங்காய் விழுது, தண்ணீர் சேர்த்து மூடி 20 நிமிடம் வேக விடுங்கள்.', timer: 1200 },
    ],
    utensils: ['Kadai', 'Mixer/Grinder', 'Pressure cooker (optional)', 'Ladle'],
    tips: ['Use fresh Chettinad masala for authentic flavour.', 'Slow cooking brings out the best taste.'],
    nutrition: { calories: 380, protein: 35, carbohydrates: 10, fat: 22, fiber: 3, disclaimer: 'Approximate values only.' },
  },
  {
    id: 'masala-dosa',
    name: 'Masala Dosa',
    nameTamil: 'மசாலா தோசை',
    description: 'Crispy golden crepe filled with spiced potato masala – the pride of South Indian breakfast.',
    image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=800&q=80',
    prepTime: 480,
    cookTime: 20,
    difficulty: 'Medium',
    servings: 4,
    cuisine: 'South Indian',
    region: 'Karnataka',
    category: 'Breakfast',
    tags: ['dosa', 'breakfast', 'vegetarian', 'south indian'],
    allergens: [],
    dietaryFlags: ['vegetarian', 'vegan'],
    ingredients: [
      { name: 'Dosa batter (fermented)', quantity: '2', unit: 'cups' },
      { name: 'Boiled potatoes', quantity: '3', unit: 'medium' },
      { name: 'Onion', quantity: '1', unit: 'large' },
      { name: 'Mustard seeds', quantity: '1', unit: 'tsp' },
      { name: 'Curry leaves', quantity: '10', unit: 'leaves' },
      { name: 'Green chillies', quantity: '2', unit: 'nos' },
      { name: 'Turmeric', quantity: '0.5', unit: 'tsp' },
      { name: 'Oil', quantity: '3', unit: 'tbsp' },
      { name: 'Salt', quantity: 'to taste' },
    ],
    steps: [
      { stepNumber: 1, instruction: 'Mash boiled potatoes coarsely. Temper with mustard seeds, curry leaves, onions, green chillies and turmeric.', instructionTamil: 'வேகவைத்த உருளைக்கிழங்கை மசிக்கவும். கடுகு, கறிவேப்பிலை, வெங்காயம், பச்சை மிளகாய், மஞ்சள் தூளுடன் தாளிக்கவும்.' },
      { stepNumber: 2, instruction: 'Heat a flat tawa on medium flame. Sprinkle water to cool, wipe dry.', instructionTamil: 'தவாவை சூடாக்கி தண்ணீர் தெளித்து துடைக்கவும்.' },
      { stepNumber: 3, instruction: 'Pour a ladle of batter in the center and spread in circular motion to a thin crepe.', instructionTamil: 'மத்தியில் கரண்டி மாவை ஊற்றி வட்டமாக மெல்லிய தோசையாக பரவுங்கள்.' },
      { stepNumber: 4, instruction: 'Drizzle oil on edges. Cook until golden and crispy.', instructionTamil: 'ஓரங்களில் எண்ணெய் விட்டு பொன்னிறமாக மொறுமொறுப்பாக வேக விடுங்கள்.', timer: 120 },
      { stepNumber: 5, instruction: 'Place potato masala in the center and fold. Serve with sambar and coconut chutney.', instructionTamil: 'மத்தியில் உருளைக்கிழங்கு மசாலா வைத்து மடித்து சாம்பார், தேங்காய் சட்னியுடன் பரிமாறுங்கள்.' },
    ],
    utensils: ['Flat tawa', 'Ladle', 'Spatula'],
    tips: ['Batter should be at room temperature for the best spread.', 'Keep the flame on medium – not too high.'],
    nutrition: { calories: 210, protein: 6, carbohydrates: 38, fat: 6, fiber: 3, disclaimer: 'Approximate values only.' },
  },
  {
    id: 'palak-paneer',
    name: 'Palak Paneer',
    nameTamil: 'பாலக் பனீர்',
    description: 'Creamy spinach gravy with soft cubes of Indian cottage cheese.',
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=800&q=80',
    prepTime: 15,
    cookTime: 25,
    difficulty: 'Easy',
    servings: 3,
    cuisine: 'North Indian',
    region: 'Punjab',
    category: 'Curry',
    tags: ['paneer', 'spinach', 'vegetarian', 'healthy'],
    allergens: ['dairy'],
    dietaryFlags: ['vegetarian'],
    ingredients: [
      { name: 'Spinach (palak)', quantity: '500g', unit: 'bunches' },
      { name: 'Paneer', quantity: '250g', unit: 'cubed' },
      { name: 'Onion', quantity: '1', unit: 'large' },
      { name: 'Tomato', quantity: '1', unit: 'medium' },
      { name: 'Cream', quantity: '2', unit: 'tbsp', optional: true },
      { name: 'Ginger-garlic paste', quantity: '1.5', unit: 'tbsp' },
      { name: 'Garam masala', quantity: '0.5', unit: 'tsp' },
      { name: 'Cumin seeds', quantity: '1', unit: 'tsp' },
      { name: 'Butter', quantity: '2', unit: 'tbsp', substitute: [{ name: 'Oil', quantity: '2 tbsp', note: 'Less rich', tasteEffect: 'Slightly less creamy' }] },
      { name: 'Salt', quantity: 'to taste' },
    ],
    steps: [
      { stepNumber: 1, instruction: 'Blanch spinach in boiling water for 2 minutes, then cool in ice water. Blend to smooth puree.', instructionTamil: 'கீரையை 2 நிமிடம் கொதிக்கும் நீரில் போட்டு ஐஸ் தண்ணீரில் குளிர வைத்து மையாக அரையுங்கள்.' },
      { stepNumber: 2, instruction: 'Fry paneer cubes until golden. Set aside.', instructionTamil: 'பனீர் துண்டுகளை பொன்னிறமாக வறுத்து வைக்கவும்.' },
      { stepNumber: 3, instruction: 'In butter, add cumin seeds, then onion, ginger-garlic paste and tomato. Cook well.', instructionTamil: 'வெண்ணெயில் சீரகம், வெங்காயம், இஞ்சி-பூண்டு விழுது, தக்காளி சேர்த்து வதக்கவும்.', timer: 300 },
      { stepNumber: 4, instruction: 'Add spinach puree, salt and garam masala. Simmer 5 minutes.', instructionTamil: 'கீரை விழுது, உப்பு, கரம் மசாலா சேர்த்து 5 நிமிடம் கொதிக்க விடுங்கள்.', timer: 300 },
      { stepNumber: 5, instruction: 'Add paneer and cream. Cook 2 more minutes. Serve hot.', instructionTamil: 'பனீர், கிரீம் சேர்த்து 2 நிமிடம் கொதிக்க விட்டு சூடாக பரிமாறுங்கள்.', timer: 120 },
    ],
    utensils: ['Pan', 'Blender', 'Ladle'],
    tips: ['Do not overcook spinach – it loses colour and nutrients.', 'Add a pinch of nutmeg for depth.'],
    nutrition: { calories: 310, protein: 18, carbohydrates: 14, fat: 22, fiber: 5, disclaimer: 'Approximate values only.' },
  },
]

// ─── Service Functions ────────────────────────────────────────────────────────

/**
 * Generate a recipe from ingredients using AI.
 * TODO: Replace mock logic with actual LLM API call.
 * Endpoint: POST /api/ai/generate-recipe
 */
export async function generateRecipeFromIngredients(
  req: RecipeGenerationRequest,
  _apiKey?: string,
): Promise<Recipe> {
  // Simulate API latency
  await delay(2000)

  const inputIngredients = req.ingredients.map(i => i.toLowerCase())

  // Find best matching recipe
  let bestMatch = MOCK_RECIPES[0]
  let bestScore = 0

  for (const recipe of MOCK_RECIPES) {
    const recipeIngredients = recipe.ingredients.map(i => i.name.toLowerCase())
    const score = inputIngredients.filter(ing =>
      recipeIngredients.some(ri => ri.includes(ing) || ing.includes(ri))
    ).length
    if (score > bestScore) {
      bestScore = score
      bestMatch = recipe
    }
  }

  return { ...bestMatch, id: `${bestMatch.id}-${Date.now()}` }
}

/**
 * Get substitutes for a given ingredient.
 * TODO: Replace with AI API call.
 */
export async function getIngredientSubstitutes(ingredient: string) {
  await delay(800)

  const substitutes: Record<string, Array<{ name: string; quantity: string; note: string; tasteEffect: string }>> = {
    butter: [
      { name: 'Ghee', quantity: 'Same quantity', note: 'Best substitute for Indian cooking', tasteEffect: 'Richer, nuttier aroma' },
      { name: 'Coconut oil', quantity: 'Same quantity', note: 'Great for South Indian dishes', tasteEffect: 'Mild coconut flavour' },
      { name: 'Olive oil', quantity: '¾ of original', note: 'Reduce by 25%', tasteEffect: 'Lighter, slightly fruity' },
    ],
    milk: [
      { name: 'Coconut milk', quantity: 'Same quantity', note: 'Best for curries', tasteEffect: 'Adds coconut flavour' },
      { name: 'Yogurt (thinned)', quantity: 'Same quantity', note: 'Tangier result', tasteEffect: 'Slightly sour' },
    ],
    cream: [
      { name: 'Coconut cream', quantity: 'Same quantity', note: 'Vegan-friendly', tasteEffect: 'Mild coconut flavour' },
      { name: 'Cashew paste', quantity: 'Same quantity', note: 'Soak & blend cashews', tasteEffect: 'Neutral, rich' },
    ],
    onion: [
      { name: 'Shallots', quantity: '1.5x the quantity', note: 'Milder flavour', tasteEffect: 'Sweeter and milder' },
      { name: 'Leeks', quantity: 'Same quantity', note: 'Use white part only', tasteEffect: 'Mild, slightly sweet' },
    ],
    'green chilli': [
      { name: 'Red chilli flakes', quantity: '½ tsp per chilli', note: 'Adjust to heat preference', tasteEffect: 'Smokier heat' },
      { name: 'Jalapeño', quantity: 'Same quantity', note: 'Milder heat', tasteEffect: 'Slightly different flavour' },
    ],
    tomato: [
      { name: 'Tamarind paste', quantity: '1 tsp per tomato', note: 'Dilute in water', tasteEffect: 'Tangier, more sour' },
      { name: 'Canned tomatoes', quantity: '½ cup per tomato', note: 'Drain excess liquid', tasteEffect: 'Similar but less fresh' },
    ],
  }

  const key = ingredient.toLowerCase()
  const found = substitutes[key] || [
    { name: `Alternative for ${ingredient}`, quantity: 'Same quantity', note: 'Adjust to taste', tasteEffect: 'May vary slightly' },
  ]

  return found
}

/**
 * Get recipes for a health goal.
 * TODO: Replace with AI-filtered API call.
 */
export async function getHealthyRecipes(goal: string): Promise<Recipe[]> {
  await delay(1000)
  return MOCK_RECIPES.slice(0, 4)
}

/**
 * Get all recipes for a region.
 */
export async function getRegionalRecipes(region: string): Promise<Recipe[]> {
  await delay(800)
  return MOCK_RECIPES.filter(r => r.region?.toLowerCase().includes(region.toLowerCase()))
}

export { MOCK_RECIPES }

// ─── Utils ───────────────────────────────────────────────────────────────────

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}
