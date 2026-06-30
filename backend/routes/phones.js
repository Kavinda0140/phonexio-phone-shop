const express = require('express')
const router = express.Router()
const Phone = require('../models/Phone')
const User = require('../models/User')
const protect = require('../middleware/auth')

// Reuse same admin-only check pattern as admin.js
const adminOnly = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId)
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access only' })
    }
    next()
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message })
  }
}

// ── POST /api/phones — Create new phone listing (admin only) ────────────────────
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    console.log('📥 New phone request:', req.body.name)

    const {
      name, brand, description, basePrice, status,
      storageOptions, colors, specs, images,
    } = req.body

    if (!name || !basePrice) {
      return res.status(400).json({ message: 'Phone name and base price are required' })
    }

    const phone = await Phone.create({
      name,
      brand,
      description,
      basePrice,
      status,
      storageOptions,
      colors,
      specs,
      images,
      createdBy: req.userId,
    })

    console.log('✅ Phone created:', phone._id)
    res.status(201).json({ message: 'Phone listing saved', phone })
  } catch (err) {
    console.error('❌ Create phone error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// ── GET /api/phones — List all phones (admin: all, public: live only) ───────────
router.get('/', async (req, res) => {
  try {
    const authHeader = req.headers.authorization
    let isAdmin = false

    if (authHeader) {
      try {
        const jwt = require('jsonwebtoken')
        const token = authHeader.split(' ')[1]
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        const user = await User.findById(decoded.id)
        if (user?.role === 'admin') isAdmin = true
      } catch (e) { /* not logged in / invalid token, treat as public */ }
    }

    const filter = isAdmin ? {} : { status: 'live' }
    const phones = await Phone.find(filter).sort({ createdAt: -1 })

    res.json({ phones })
  } catch (err) {
    console.error('❌ List phones error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// ── GET /api/phones/:id — Single phone ───────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const phone = await Phone.findById(req.params.id)
    if (!phone) return res.status(404).json({ message: 'Phone not found' })
    res.json({ phone })
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// ── PUT /api/phones/:id — Update phone (admin only) ──────────────────────────────
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const phone = await Phone.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!phone) return res.status(404).json({ message: 'Phone not found' })
    res.json({ message: 'Phone updated', phone })
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// ── DELETE /api/phones/:id — Delete phone (admin only) ───────────────────────────
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const phone = await Phone.findByIdAndDelete(req.params.id)
    if (!phone) return res.status(404).json({ message: 'Phone not found' })
    res.json({ message: 'Phone deleted' })
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

module.exports = router