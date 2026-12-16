import React from 'react'
import type { NutritionInfo } from '../../types'

interface Props {
  nutrition: NutritionInfo
  compact?: boolean
}

export default function NutritionBadge({ nutrition, compact = false }: Props) {
  const stats = [
    { label: 'Calories', value: `${nutrition.calories}`, unit: 'kcal', color: 'text-brand-orange' },
    { label: 'Protein', value: `${nutrition.protein}g`, unit: '', color: 'text-blue-600' },
    { label: 'Carbs', value: `${nutrition.carbohydrates}g`, unit: '', color: 'text-yellow-600' },
    { label: 'Fat', value: `${nutrition.fat}g`, unit: '', color: 'text-red-500' },
    { label: 'Fiber', value: `${nutrition.fiber}g`, unit: '', color: 'text-green-600' },
  ]

  if (compact) {
    return (
      <div className="flex items-center gap-3 flex-wrap">
        {stats.map(s => (
          <div key={s.label} className="text-center">
            <div className={`text-sm font-bold ${s.color}`}>{s.value}{s.unit}</div>
            <div className="text-xs text-brand-brown-light">{s.label}</div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="bg-orange-50 rounded-2xl p-5">
      <h4 className="font-semibold text-brand-brown mb-4 flex items-center gap-2">
        📊 Nutrition per Serving
        <span className="text-xs font-normal text-brand-brown-light">(approximate)</span>
      </h4>
      <div className="grid grid-cols-5 gap-3">
        {stats.map(s => (
          <div key={s.label} className="text-center bg-white rounded-xl p-3 shadow-sm">
            <div className={`text-lg font-bold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-brand-brown-light mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>
      <p className="text-xs text-orange-400 mt-3">⚠️ {nutrition.disclaimer}</p>
    </div>
  )
}
