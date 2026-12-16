import React from 'react'
import clsx from 'clsx'

interface Props {
  size?: 'sm' | 'md' | 'lg'
  message?: string
  className?: string
}

export default function LoadingSpinner({ size = 'md', message, className }: Props) {
  const sizes = { sm: 'w-5 h-5', md: 'w-10 h-10', lg: 'w-16 h-16' }

  return (
    <div className={clsx('flex flex-col items-center justify-center gap-3', className)}>
      <div className={clsx('relative', sizes[size])}>
        <div className="absolute inset-0 rounded-full border-4 border-orange-100" />
        <div className="absolute inset-0 rounded-full border-4 border-brand-orange border-t-transparent animate-spin" />
        <div className="absolute inset-2 flex items-center justify-center text-sm">
          🍳
        </div>
      </div>
      {message && (
        <p className="text-brand-brown-light text-sm font-medium animate-pulse">{message}</p>
      )}
    </div>
  )
}

export function PageLoader({ message = 'Dharma Chef is thinking...' }: { message?: string }) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <LoadingSpinner size="lg" message={message} />
    </div>
  )
}
