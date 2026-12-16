import React from 'react'

interface Props {
  icon?: string
  title: string
  description?: string
  action?: React.ReactNode
}

export default function EmptyState({ icon = '🍳', title, description, action }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
      <div className="text-6xl mb-4 animate-float">{icon}</div>
      <h3 className="text-xl font-display font-bold text-brand-brown mb-2">{title}</h3>
      {description && (
        <p className="text-brand-brown-light text-sm max-w-xs mx-auto mb-6">{description}</p>
      )}
      {action && <div>{action}</div>}
    </div>
  )
}
