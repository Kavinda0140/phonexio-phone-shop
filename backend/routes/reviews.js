const express = require('express')
const router = express.Router()
const jwt = require('jsonwebtoken')
const Review = require('../models/Review')
const User = require('../models/User')
const protect = require('../middleware/auth')

function getInitials(name = '') {
  const parts = name.trim().split(' ')
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

// ── GET /api/reviews/:productId — all reviews for a product (public) ────────────
router.get('/:productId', async (req, res) => {
  try {
    // Optionally decode the token (if sent) just to flag which review is "mine"
    let currentUserId = null
    const authHeader = req.headers.authorization
    if (authHeader) {
      try {
        const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET)
        currentUserId = decoded.id
      } catch (e) {}
    }

    const reviews = await Review.find({ productId: req.params.productId }).sort('-createdAt')
    const avgRating = reviews.length
      ? parseFloat((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1))
      : 0

    res.json({
      reviews: reviews.map((r) => ({
        id: r._id,
        name: r.name,
        initials: getInitials(r.name),
        rating: r.rating,
        text: r.text,
        verified: true,
        isOwn: currentUserId ? currentUserId === r.userId.toString() : false,
      })),
      avgRating,
      reviewCount: reviews.length,
    })
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// ── POST /api/reviews/:productId — submit or update a review ───────────────────
router.post('/:productId', protect, async (req, res) => {
  try {
    const { rating, text } = req.body

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' })
    }
    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Review text is required' })
    }

    const user = await User.findById(req.userId)
    if (!user) return res.status(404).json({ message: 'User not found' })

    // One review per user per product — resubmitting updates the existing one
    const review = await Review.findOneAndUpdate(
      { productId: req.params.productId, userId: req.userId },
      { rating, text: text.trim(), name: user.name },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    )

    res.status(201).json({
      message: 'Review saved',
      review: {
        id: review._id,
        name: review.name,
        initials: getInitials(review.name),
        rating: review.rating,
        text: review.text,
        verified: true,
        isOwn: true,
      },
    })
  } catch (err) {
    console.error('❌ Review submit error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

module.exports = router