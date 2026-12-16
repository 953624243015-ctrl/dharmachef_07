import React from 'react'
import { Star } from 'lucide-react'
import clsx from 'clsx'

/** Read-only star summary: filled stars for the integer part, plus average + count. */
export function StarSummary({ average, count, size = 14 }: { average: number | null | undefined; count?: number; size?: number }) {
  const avg = typeof average === 'number' && average > 0 ? average : null
  return (
    <span className="inline-flex items-center gap-1" title={avg ? `Average ${avg} of 5 from ${count ?? 0} reviews` : 'No ratings yet'}>
      {avg === null ? (
        <span className="text-[11px] text-brand-brown-light">No ratings yet</span>
      ) : (
        <>
          <span className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map(i => (
              <Star
                key={i}
                size={size}
                className={clsx(i <= Math.round(avg) ? 'text-brand-gold fill-brand-gold' : 'text-orange-200 fill-orange-200')}
              />
            ))}
          </span>
          <span className="text-xs font-semibold text-brand-brown">{avg.toFixed(1)}</span>
          {!!count && <span className="text-[11px] text-brand-brown-light">({count})</span>}
        </>
      )}
    </span>
  )
}

/** Interactive 1–5 star picker used by the review form. */
export function StarPicker({ value, onChange, disabled }: { value: number; onChange: (v: number) => void; disabled?: boolean }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(i => (
        <button
          key={i}
          type="button"
          disabled={disabled}
          aria-label={`Rate ${i} star${i > 1 ? 's' : ''}`}
          onClick={() => onChange(i)}
          className="p-0.5 transition-transform hover:scale-110 disabled:opacity-40"
        >
          <Star size={24} className={i <= value ? 'text-brand-gold fill-brand-gold' : 'text-orange-200 fill-orange-50'} />
        </button>
      ))}
      <span className="ml-2 text-sm font-semibold text-brand-brown">{value > 0 ? `${value}/5` : 'Pick a rating'}</span>
    </div>
  )
}
