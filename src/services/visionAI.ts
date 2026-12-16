/**
 * Vision AI Service
 * Detects ingredients from uploaded food/fridge photos.
 * Currently returns mock detection for demo.
 * Replace with Google Cloud Vision, Azure Computer Vision, or OpenAI Vision API.
 *
 * TODO: POST /api/vision/detect  { imageBase64 } → { ingredients, confidence }
 */

import type { VisionDetectionResult } from '../types'

const MOCK_DETECTIONS: VisionDetectionResult[] = [
  {
    detectedIngredients: ['Tomato', 'Onion', 'Potato', 'Green chilli', 'Egg'],
    confidence: 0.91,
    imageDescription: 'A collection of fresh vegetables and eggs on a kitchen counter.',
  },
  {
    detectedIngredients: ['Chicken', 'Ginger', 'Garlic', 'Lemon', 'Coriander'],
    confidence: 0.87,
    imageDescription: 'Fresh chicken pieces with marinade ingredients.',
  },
  {
    detectedIngredients: ['Spinach', 'Paneer', 'Cream', 'Onion', 'Tomato', 'Spices'],
    confidence: 0.89,
    imageDescription: 'Paneer cubes with fresh spinach and vegetables.',
  },
  {
    detectedIngredients: ['Rice', 'Dal', 'Turmeric', 'Mustard seeds', 'Curry leaves'],
    confidence: 0.93,
    imageDescription: 'A refrigerator with staple South Indian ingredients.',
  },
]

/**
 * Analyze an uploaded image and detect ingredients.
 * @param imageFile - File object from user upload
 * @returns VisionDetectionResult
 */
export async function detectIngredientsFromImage(
  _imageFile: File,
  _apiKey?: string,
): Promise<VisionDetectionResult> {
  // Simulate API latency
  await delay(2500)

  // Return a random mock detection
  const result = MOCK_DETECTIONS[Math.floor(Math.random() * MOCK_DETECTIONS.length)]
  return result
}

/**
 * Convert file to base64 for API transmission.
 */
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      resolve(result.split(',')[1]) // Strip data URL prefix
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}
