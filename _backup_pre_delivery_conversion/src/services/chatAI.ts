/**
 * Dharma AI Chat Service
 * Handles multi-language chat (Tamil, English, Tanglish).
 * Currently uses rule-based responses for demo.
 * TODO: Replace with OpenAI GPT / Google Gemini API call.
 * Endpoint: POST /api/chat  { messages, language } → { reply }
 */

import type { ChatMessage, VoiceLanguage } from '../types'

interface ChatResponse {
  content: string
  language: VoiceLanguage
}

// ─── Intent detection ─────────────────────────────────────────────────────────

function detectIntent(text: string): string {
  const lower = text.toLowerCase()
  if (lower.includes('recipe') || lower.includes('recipe') || lower.includes('recip') || lower.includes('cook') || lower.includes('cook') || lower.includes('enna seiyalam') || lower.includes('enna cook')) return 'recipe'
  if (lower.includes('substitute') || lower.includes('replace') || lower.includes('illa') || lower.includes('இல்ல') || lower.includes('alternative')) return 'substitute'
  if (lower.includes('time') || lower.includes('minutes') || lower.includes('நிமிடம்') || lower.includes('epdi')) return 'time'
  if (lower.includes('healthy') || lower.includes('health') || lower.includes('ஆரோக்கியம்') || lower.includes('protein') || lower.includes('calorie')) return 'health'
  if (lower.includes('தமிழ்') || lower.includes('tamil') || lower.includes('translate') || lower.includes('சொல்லு')) return 'translate'
  if (lower.includes('hello') || lower.includes('hi') || lower.includes('vanakkam') || lower.includes('வணக்கம்')) return 'greeting'
  if (lower.includes('tip') || lower.includes('tip') || lower.includes('help') || lower.includes('உதவி')) return 'tip'
  return 'general'
}

// ─── Response templates ───────────────────────────────────────────────────────

const RESPONSES: Record<string, Record<string, string>> = {
  greeting: {
    tamil: 'வணக்கம்! நான் Dharma AI. உங்களுக்கு என்ன உதவி செய்யட்டும்? 😊',
    english: 'Hello! I am Dharma AI, your personal cooking assistant. How can I help you today? 😊',
    tanglish: 'Vanakkam! Naan Dharma AI. Ungalukku enna help panna? 😊',
  },
  recipe: {
    tamil: 'நீங்கள் கொடுத்த பொருட்களை வைத்து நான் ஒரு சிறப்பான recipe தயார் செய்கிறேன்! "AI Recipes" பக்கத்திற்கு சென்று ingredients enter பண்ணுங்கள் 🍳',
    english: 'I can help you create a recipe! Head to the AI Recipes page, enter your ingredients and I\'ll generate the perfect recipe for you 🍳',
    tanglish: 'Recipe ah? AI Recipes page-ku poyitu ungaloda ingredients enter pannunga, naan perfect recipe create pannren! 🍳',
  },
  substitute: {
    tamil: 'கவலைப்படாதீர்கள்! நான் உங்களுக்கு சிறந்த மாற்றுப் பொருட்கள் சொல்கிறேன். எந்த ingredient இல்லை என்று சொல்லுங்கள்?',
    english: 'No worries! I can suggest great substitutes. Which ingredient are you missing?',
    tanglish: 'Worry pannatha! Entha ingredient illanu sollunga, naan best substitute suggest pannren.',
  },
  time: {
    tamil: '10 நிமிடத்தில் சமைக்க: Egg fried rice, Omelette, Poha, Upma, அல்லது Maggi noodles செய்யலாம்! எது வேணும்?',
    english: 'In 10 minutes you can make: Egg fried rice, Omelette, Poha, Upma, or quick Pasta! Which one interests you?',
    tanglish: '10 minutes-la Egg fried rice, Omelette, Poha, Upma pannalam! Edhu venum?',
  },
  health: {
    tamil: 'ஆரோக்கியமான உணவுகளுக்கு "Healthy Foods" பக்கம் பாருங்கள். அங்கு protein-rich, low-calorie மற்றும் vegetarian recipes கிடைக்கும்! 💪',
    english: 'Check the Healthy Foods page for curated nutritious recipes based on your goals – high protein, low calorie, and more! 💪',
    tanglish: 'Healthy Foods page check pannunga! High protein, low calorie recipes ellam irukku 💪',
  },
  translate: {
    tamil: 'நான் recipes-ஐ தமிழில் சொல்ல தயாராக இருக்கிறேன்! Voice Chef பக்கம் சென்று Tamil voice-ஐ select பண்ணுங்கள் 🎙️',
    english: 'I can provide recipes in Tamil! Go to the Voice Chef page and select Tamil language for step-by-step Tamil instructions 🎙️',
    tanglish: 'Tamil-la venum ah? Voice Chef page-ku poyitu Tamil select pannunga! 🎙️',
  },
  tip: {
    tamil: '💡 Cooking tip: Onion-ஐ நீண்ட நேரம் வதக்கினால் curry-ல் sweetness வரும். Tomato சேர்க்கும் முன் onion ponniramamaga irukkanum!',
    english: '💡 Cooking tip: Frying onions until golden brown adds natural sweetness to your curry. Always cook onions before adding tomatoes!',
    tanglish: '💡 Tip: Onion-ai golden brown aagura varai vadhakkunga, curry-la natural sweetness varum!',
  },
  general: {
    tamil: 'நான் recipes, cooking tips, ingredient substitutes மற்றும் meal planning பற்றி உதவி செய்கிறேன். என்ன தெரிய வேண்டும்?',
    english: 'I can help with recipes, cooking tips, ingredient substitutes, and meal planning. What would you like to know?',
    tanglish: 'Recipes, cooking tips, substitutes, meal planning - ellam help pannuven. Enna venum?',
  },
}

/**
 * Get AI chat response.
 * TODO: Replace mock logic with actual LLM API call.
 */
export async function getChatResponse(
  userMessage: string,
  language: VoiceLanguage,
  _history: ChatMessage[],
): Promise<ChatResponse> {
  // Simulate latency
  await delay(900 + Math.random() * 600)

  const intent = detectIntent(userMessage)
  const responses = RESPONSES[intent] || RESPONSES.general
  const content = responses[language] || responses.english

  return { content, language }
}

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}
