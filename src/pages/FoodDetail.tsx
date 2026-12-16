import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Clock, Plus, Minus, ShoppingCart, ArrowLeft, MapPin, Star, MessageSquare } from 'lucide-react'
import { apiFood, apiFoods, apiSubmitReview, ApiError } from '../services/api'
import { getCustomizationSpec } from '../services/customizationSpecs'
import { useApp } from '../context/AppContext'
import FoodCard from '../components/ui/FoodCard'
import CustomizationPanel from '../components/ui/CustomizationPanel'
import { StarPicker, StarSummary } from '../components/ui/StarRating'
import type { Category, FoodItem, Review } from '../types'
import type { CustomizationChoice } from '../types/customization'
import { emptyChoice } from '../types/customization'
import clsx from 'clsx'

export default function FoodDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { addToCartCustomized, authUser, cart } = useApp()

  const [food, setFood] = useState<FoodItem | null>(null)
  const [category, setCategory] = useState<Category | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [related, setRelated] = useState<FoodItem[]>([])
  const [qty, setQty] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [added, setAdded] = useState(false)
  const [addErr, setAddErr] = useState('')

  // customization
  const [customization, setCustomization] = useState<CustomizationChoice>(emptyChoice())

  // review state
  const [starInput, setStarInput] = useState(0)
  const [reviewText, setReviewText] = useState('')
  const [reviewBusy, setReviewBusy] = useState(false)
  const [reviewMsg, setReviewMsg] = useState('')
  const [reviewErr, setReviewErr] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true); setError(''); setQty(1)
    setCustomization(emptyChoice())
    setStarInput(0); setReviewText(''); setReviewMsg(''); setReviewErr('')
    ;(async () => {
      try {
        if (!id) throw new ApiError('Missing food id.', 400)
        const data = await apiFood(id)
        if (cancelled) return
        setFood(data.food); setReviews(data.reviews ?? [])
        setCategory(data.category)
        const sameCat = await apiFoods({ category: data.food.category })
        if (!cancelled) setRelated(sameCat.filter(f => f.id !== data.food.id).slice(0, 3))
      } catch (e) {
        if (!cancelled) setError(e instanceof ApiError ? e.message : 'Could not load this dish.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { cancelled = true }
  }, [id])

  const spec = food ? getCustomizationSpec(food) : []

  const handleAdd = async () => {
    if (!food) return
    setAddErr('')
    if (!authUser) { navigate('/login', { state: { from: `/food/${food.id}` } }); return }
    // validate required groups
    for (const group of spec) {
      if (group.required && !customization.chosen.some(c => c.groupId === group.id)) {
        setAddErr(`Please select ${group.label}.`); return
      }
    }
    try {
      await addToCartCustomized(food, qty, spec.length > 0 ? customization : null)
      setAdded(true); setTimeout(() => setAdded(false), 1500)
    } catch (e) {
      setAddErr(e instanceof ApiError ? e.message : 'Could not add to cart.')
    }
  }

  const submitReview = async () => {
    if (!food) return
    setReviewErr(''); setReviewMsg('')
    if (starInput < 1 || starInput > 5) return setReviewErr('Pick a star rating from 1 to 5.')
    if (reviewText.trim().length < 2) return setReviewErr('Write a short review (at least 2 characters).')
    setReviewBusy(true)
    try {
      const data = await apiSubmitReview(food.id, starInput, reviewText.trim())
      setFood(data.food); setReviews(data.reviews ?? [])
      setReviewText(''); setStarInput(0)
      setReviewMsg('Thanks! Your rating and review were saved.')
    } catch (e) {
      setReviewErr(e instanceof ApiError ? e.message : 'Could not save your review.')
    } finally {
      setReviewBusy(false)
    }
  }

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-16 text-center text-brand-brown-light">Loading dish...</div>
  if (error || !food) return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <div className="text-6xl mb-4">🍽</div>
      <h2 className="text-2xl font-display font-bold text-brand-brown mb-2">{error || 'Dish not found'}</h2>
      <Link to="/menu" className="btn-primary mt-4">Back to Menu</Link>
    </div>
  )

  const inCart = cart?.items.filter(l => l.foodId === food.id).reduce((s, l) => s + l.qty, 0) ?? 0
  const addOnTotal = customization.addOnTotal
  const unitPrice = food.price + addOnTotal

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-brand-brown-light hover:text-brand-orange text-sm font-medium mb-6">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="card overflow-hidden mb-8">
        <div className="grid md:grid-cols-2">
          {/* Image */}
          <div className="relative h-64 md:h-full min-h-[16rem]">
            {food.image
              ? <img src={food.image} alt={food.name} className="w-full h-full object-cover" />
              : <div className="w-full h-full bg-gradient-to-br from-orange-200 to-orange-300 flex items-center justify-center text-7xl">🍽</div>}
            <span className={clsx('absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-bold', food.veg ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700')}>
              {food.veg ? '● Veg' : '● Non-veg'}
            </span>
          </div>

          {/* Details */}
          <div className="p-6 flex flex-col">
            <h1 className="text-2xl md:text-3xl font-display font-bold text-brand-brown">{food.name}</h1>
            <div className="mt-1"><StarSummary average={food.avgRating ?? null} count={food.reviewCount ?? 0} size={16} /></div>
            <p className="text-xs text-brand-brown-light mt-1 flex items-center gap-1">
              <MapPin size={12} className="text-brand-orange" /> {food.restaurant} · Demo listing
              {category && <> · {category.emoji} {category.name}</>}
            </p>
            <p className="text-brand-brown-light text-sm leading-relaxed mt-4">{food.description}</p>

            <div className="grid grid-cols-3 gap-3 my-5 text-center">
              <div className="bg-orange-50 rounded-xl p-3">
                <div className="font-bold text-brand-orange text-lg">
                  ₹{unitPrice}
                  {addOnTotal > 0 && <span className="text-xs text-brand-brown-light ml-1 block">base ₹{food.price}</span>}
                </div>
                <div className="text-[11px] text-brand-brown-light">Price</div>
              </div>
              <div className="bg-orange-50 rounded-xl p-3">
                <div className="font-bold text-brand-brown text-lg flex items-center justify-center gap-1"><Clock size={14} /> {food.prepTime ?? 15}m</div>
                <div className="text-[11px] text-brand-brown-light">Prep time</div>
              </div>
              <div className="bg-orange-50 rounded-xl p-3">
                <div className={clsx('font-bold text-lg', food.available ? 'text-green-600' : 'text-red-500')}>
                  {food.available ? 'Available' : 'Sold out'}
                </div>
                <div className="text-[11px] text-brand-brown-light">Availability</div>
              </div>
            </div>

            {/* Customization panel */}
            {spec.length > 0 && (
              <CustomizationPanel
                spec={spec}
                value={customization}
                onChange={setCustomization}
                disabled={!food.available}
              />
            )}

            {food.available ? (
              <div className="mt-4">
                <div className="flex items-center gap-3 mb-3">
                  <button onClick={() => setQty(q => Math.max(1, q - 1))} className="w-9 h-9 border border-orange-200 rounded-xl text-brand-brown hover:bg-orange-50 flex items-center justify-center"><Minus size={15} /></button>
                  <span className="font-bold text-brand-brown w-8 text-center">{qty}</span>
                  <button onClick={() => setQty(q => Math.min(20, q + 1))} className="w-9 h-9 border border-orange-200 rounded-xl text-brand-brown hover:bg-orange-50 flex items-center justify-center"><Plus size={15} /></button>
                  {inCart > 0 && <span className="text-xs text-brand-orange ml-2">{inCart} already in cart</span>}
                </div>
                {addErr && <p className="text-red-500 text-xs mb-2">{addErr}</p>}
                <div className="flex gap-3">
                  <button onClick={handleAdd} className="btn-primary flex-1 py-3">
                    {added ? '✓ Added to cart' : (
                      <>
                        <ShoppingCart size={17} />
                        Add to Cart
                        {unitPrice !== food.price && <span className="ml-1 text-orange-200 text-xs">(₹{unitPrice * qty})</span>}
                      </>
                    )}
                  </button>
                  <Link to="/cart" className="btn-secondary py-3 px-5">View Cart</Link>
                </div>
              </div>
            ) : (
              <p className="mt-auto bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
                This dish is currently unavailable.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Ratings & reviews */}
      <div className="card p-5 mb-8">
        <h2 className="font-display font-bold text-brand-brown text-xl mb-3 flex items-center gap-2">
          <Star size={18} className="text-brand-gold fill-brand-gold" /> Ratings & Reviews
        </h2>
        <div className="mb-4"><StarSummary average={food.avgRating ?? null} count={food.reviewCount ?? 0} size={18} /></div>

        {authUser ? (
          <div className="bg-orange-50 rounded-2xl p-4 mb-5">
            <p className="text-sm font-semibold text-brand-brown mb-2">
              <MessageSquare size={14} className="inline mr-1 text-brand-orange" /> Rate this dish (verified purchasers only)
            </p>
            <StarPicker value={starInput} onChange={setStarInput} disabled={reviewBusy} />
            <textarea value={reviewText} onChange={e => setReviewText(e.target.value)} rows={3} maxLength={600}
              placeholder="Share how it tasted..." className="input-field mt-3" disabled={reviewBusy} />
            {reviewErr && <p className="text-red-500 text-xs mt-2">{reviewErr}</p>}
            {reviewMsg && <p className="text-green-600 text-xs mt-2">{reviewMsg}</p>}
            <button onClick={submitReview} disabled={reviewBusy} className="btn-primary text-sm mt-3">
              {reviewBusy ? 'Saving...' : 'Submit Rating & Review'}
            </button>
          </div>
        ) : (
          <p className="text-sm text-brand-brown-light mb-5">
            <Link to="/login" state={{ from: `/food/${food.id}` }} className="text-brand-orange hover:underline">Sign in</Link> to rate this dish after ordering it.
          </p>
        )}

        {reviews.length === 0 ? (
          <p className="text-sm text-brand-brown-light">No reviews yet — be the first verified purchaser.</p>
        ) : (
          <div className="space-y-3">
            {reviews.map(rv => (
              <div key={rv.id} className="border border-orange-100 rounded-2xl p-4">
                <div className="flex items-center justify-between flex-wrap gap-2 mb-1">
                  <span className="text-sm font-semibold text-brand-brown">{rv.userName || 'Customer'}</span>
                  <span className="flex items-center gap-0.5">
                    {[1,2,3,4,5].map(i => <Star key={i} size={13} className={i <= rv.rating ? 'text-brand-gold fill-brand-gold' : 'text-orange-200 fill-orange-100'} />)}
                  </span>
                </div>
                <p className="text-xs text-brand-brown-light mb-1">{new Date(rv.createdAt).toLocaleString()}{rv.updatedAt ? ' · edited' : ''} · verified purchase</p>
                <p className="text-sm text-brand-brown">{rv.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {related.length > 0 && (
        <div>
          <h2 className="font-display font-bold text-brand-brown text-xl mb-4">More from {category?.name ?? 'the kitchen'}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.map(f => <FoodCard key={f.id} food={f} />)}
          </div>
        </div>
      )}
    </div>
  )
}
