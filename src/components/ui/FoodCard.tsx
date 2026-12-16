import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Check, Clock, MapPin } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import type { FoodItem } from '../../types'
import clsx from 'clsx'
import { ApiError } from '../../services/api'
import { StarSummary } from './StarRating'

interface Props {
  food: FoodItem
}

export default function FoodCard({ food }: Props) {
  const { addToCart, authUser, cart } = useApp()
  const navigate = useNavigate()
  const [added, setAdded] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const inCart = cart?.items.find(l => l.foodId === food.id)?.qty ?? 0

  const handleAdd = async () => {
    setErr('')
    if (!authUser) {
      navigate('/login', { state: { from: `/food/${food.id}` } })
      return
    }
    setBusy(true)
    try {
      await addToCart(food, 1)
      setAdded(true)
      setTimeout(() => setAdded(false), 1500)
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Could not add to cart.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={clsx('card group flex flex-col', food.available === false && 'opacity-60')}>
      <Link to={`/food/${food.id}`} className="relative block overflow-hidden h-44">
        {food.image ? (
          <img src={food.image} alt={food.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center text-5xl">🍽</div>
        )}
        <span className={clsx(
          'absolute top-3 left-3 w-6 h-6 rounded-full border-2 bg-white flex items-center justify-center',
          food.veg ? 'border-green-500' : 'border-red-500'
        )}>
          <span className={clsx('w-2.5 h-2.5 rounded-full', food.veg ? 'bg-green-500' : 'bg-red-500')} />
        </span>
        {food.available === false && (
          <span className="absolute inset-0 bg-black/50 text-white flex items-center justify-center text-sm font-semibold">
            Currently unavailable
          </span>
        )}
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <Link to={`/food/${food.id}`} className="font-display font-bold text-brand-brown leading-tight hover:text-brand-orange transition-colors">
          {food.name}
        </Link>
        <div className="mt-1"><StarSummary average={food.avgRating ?? null} count={food.reviewCount ?? 0} /></div>
        <p className="text-xs text-brand-brown-light mt-1 flex items-center gap-1">
          <MapPin size={12} className="text-brand-orange" /> {food.restaurant} · Demo listing
        </p>
        <p className="text-sm text-brand-brown-light line-clamp-2 mt-2 flex-1">{food.description}</p>

        <div className="flex items-center justify-between mt-3">
          <div>
            <div className="font-bold text-brand-orange text-lg">₹{food.price}</div>
            <div className="text-[11px] text-brand-brown-light flex items-center gap-1">
              <Clock size={11} /> {food.prepTime ?? 15} min
            </div>
          </div>
          <button
            onClick={handleAdd}
            disabled={busy || food.available === false}
            className={clsx(
              'flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all',
              added ? 'bg-green-500 text-white'
                : 'bg-brand-orange text-white hover:bg-brand-orange-dark disabled:opacity-40'
            )}
          >
            {added ? <><Check size={15} /> Added</> : <><Plus size={15} /> {inCart > 0 ? `Add (${inCart})` : 'Add'}</>}
          </button>
        </div>
        {err && <p className="text-red-500 text-xs mt-2">{err}</p>}
      </div>
    </div>
  )
}
