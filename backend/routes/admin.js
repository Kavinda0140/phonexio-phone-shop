const express = require('express')
const router = express.Router()
const User = require('../models/User')
const Cart = require('../models/Cart')
const protect = require('../middleware/auth')

// Middleware: only allow role === 'admin'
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

// ── GET /api/admin/stats — Dashboard overview numbers ───────────────────────────
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const totalCustomers = await User.countDocuments({ role: 'user' })

    // Total revenue + orders processed = sum across all carts (simple version)
    const carts = await Cart.find()
    let totalRevenue = 0
    let totalOrders = 0

    carts.forEach(cart => {
      cart.items.forEach(item => {
        totalRevenue += item.price * item.quantity
        totalOrders += item.quantity
      })
    })

    res.json({
      totalRevenue,
      ordersProcessed: totalOrders,
      newCustomers: totalCustomers,
    })
  } catch (err) {
    console.error('❌ Admin stats error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// ── GET /api/admin/users — All registered users (for Users management page) ─────
router.get('/users', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort('-createdAt')
    res.json(users)
  } catch (err) {
    console.error('❌ Admin users error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

module.exports = router