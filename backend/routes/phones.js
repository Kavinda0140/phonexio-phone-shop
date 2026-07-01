const express = require('express')
const router = express.Router()
const Phone = require('../models/Phone')
const User = require('../models/User')
const protect = require('../middleware/auth')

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

// ── Shape phone for frontend ────────────────────────────────────────────────
const shapePhone = (p) => ({
  id: p._id.toString(),            // ✅ string id for cart compatibility
  brand: p.brand || 'PhoneXio',
  name: p.name,
  isNewArrival: p.isNewArrival || false,
  badge: p.isNewArrival ? 'New Arrival' : (p.status === 'live' ? 'New Arrival' : null),
  badgeColor: 'cyan',
  rating: 4.5,
  highlight: p.specs?.processor || '',
  price: p.basePrice,
  originalPrice: null,
  stockCount: p.stockCount || 0,
  image: p.images?.[0] || null,    // first image for card thumbnail
  images: p.images || [],          // ✅ ALL images for detail page gallery
  detail: {
    name: p.name,
    badge: p.isNewArrival ? 'New Arrival' : (p.status === 'live' ? 'New Arrival' : null),
    description: p.description || '',
    price: p.basePrice,
    originalPrice: null,
    colors: p.colors?.length > 0 ? p.colors : [{ name: 'Default', hex: '#1a1f35' }],
    storageOptions: p.storageOptions?.length > 0 ? p.storageOptions : ['128GB'],
    specs: [
      { icon: '⚡', label: 'Chip',    value: p.specs?.processor      || 'N/A' },
      { icon: '🖥️', label: 'Display', value: p.specs?.displayType    || 'N/A' },
      { icon: '🔋', label: 'Battery', value: p.specs?.batteryCapacity || 'N/A' },
      { icon: '📱', label: 'OS',      value: p.specs?.osVersion      || 'N/A' },
    ],
    reviews: [],
    reviewCount: 0,
    avgRating: 4.5,
  },
})

// POST /api/phones
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { name, brand, description, basePrice, status,
            storageOptions, colors, specs, images, stockCount } = req.body
    if (!name || !basePrice) {
      return res.status(400).json({ message: 'Phone name and base price are required' })
    }
    const phone = await Phone.create({
      name, brand, description, basePrice, status,
      storageOptions, colors, specs, images, stockCount,
      createdBy: req.userId,
    })
    console.log('✅ Phone created:', phone.name)
    res.status(201).json({ message: 'Phone listing saved', phone: shapePhone(phone) })
  } catch (err) {
    console.error('❌ Create phone error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// GET /api/phones
router.get('/', async (req, res) => {
  try {
    const authHeader = req.headers.authorization
    let isAdmin = false
    if (authHeader) {
      try {
        const jwt = require('jsonwebtoken')
        const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET)
        const user = await User.findById(decoded.id)
        if (user?.role === 'admin') isAdmin = true
      } catch (e) {}
    }
    const phones = await Phone.find(isAdmin ? {} : { status: 'live' }).sort({ createdAt: -1 })
    res.json({ phones: phones.map(shapePhone) })
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// GET /api/phones/:id
router.get('/:id', async (req, res) => {
  try {
    const phone = await Phone.findById(req.params.id)
    if (!phone) return res.status(404).json({ message: 'Phone not found' })
    res.json({ phone: shapePhone(phone) })
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// PUT /api/phones/:id
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const phone = await Phone.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!phone) return res.status(404).json({ message: 'Phone not found' })
    res.json({ message: 'Phone updated', phone: shapePhone(phone) })
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// DELETE /api/phones/:id
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Phone.findByIdAndDelete(req.params.id)
    res.json({ message: 'Phone deleted' })
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

module.exports = router