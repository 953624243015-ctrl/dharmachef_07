import { Router } from 'express'
import { getDb, saveDb, uid } from '../db.js'
import { requireUser, str } from '../auth.js'

const r = Router()

/** Average rating + review count for one food, derived from persisted reviews. */
export function ratingFor(db, foodId) {
  const list = (db.reviews || []).filter(rv => rv.foodId === foodId)
  if (list.length === 0) return { avgRating: null, reviewCount: 0 }
  const sum = list.reduce((s, rv) => s + Number(rv.rating || 0), 0)
  return { avgRating: Math.round((sum / list.length) * 10) / 10, reviewCount: list.length }
}

/** Attach aggregate rating fields to a food object (copy). */
export function withRating(db, food) {
  const { avgRating, reviewCount } = ratingFor(db, food.id)
  return { ...food, avgRating, reviewCount }
}

function reviewView(db, rv) {
  const food = db.foods.find(f => f.id === rv.foodId)
  return {
    id: rv.id,
    foodId: rv.foodId,
    foodName: food ? food.name : '(deleted dish)',
    userId: rv.userId,
    userName: rv.userName,
    rating: rv.rating,
    text: rv.text,
    createdAt: rv.createdAt,
    updatedAt: rv.updatedAt,
  }
}

function hasVerifiedPurchase(db, userId, foodId) {
  return (db.orders || []).some(o =>
    o.userId === userId &&
    o.status !== 'CANCELLED' &&
    (o.items || []).some(i => i.foodId === foodId)
  )
}

/**
 * Submit or update a review. Only signed-in customers with a non-cancelled
 * order containing this dish may review it (verified-purchase rule enforced
 * server-side, not in the UI).
 */
r.post('/', requireUser, (req, res) => {
  const db = getDb()
  const user = db.users.find(u => u.id === req.user.id)
  if (!user) return res.status(401).json({ error: 'Session no longer valid.' })

  const foodId = str(req.body?.foodId)
  const rating = Number(req.body?.rating)
  const text = str(req.body?.text)

  const food = db.foods.find(f => f.id === foodId)
  if (!food) return res.status(404).json({ error: 'Food item not found.' })
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be a whole number from 1 to 5.' })
  }
  if (text.length < 2 || text.length > 600) {
    return res.status(400).json({ error: 'Review text must be between 2 and 600 characters.' })
  }
  if (!hasVerifiedPurchase(db, user.id, foodId)) {
    return res.status(403).json({ error: 'Only customers who have ordered this dish can rate it.' })
  }

  const existing = (db.reviews || []).find(rv => rv.foodId === foodId && rv.userId === user.id)
  let review
  if (existing) {
    existing.rating = rating
    existing.text = text
    existing.updatedAt = new Date().toISOString()
    review = existing
  } else {
    review = {
      id: uid('rev'),
      foodId,
      userId: user.id,
      userName: user.name,
      rating,
      text,
      createdAt: new Date().toISOString(),
      updatedAt: null,
    }
    db.reviews.push(review)
  }
  saveDb()

  const pubReviews = db.reviews
    .filter(rv => rv.foodId === foodId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map(rv => reviewView(db, rv))

  res.status(existing ? 200 : 201).json({
    review: reviewView(db, review),
    food: withRating(db, food),
    reviews: pubReviews,
  })
})

export default r
