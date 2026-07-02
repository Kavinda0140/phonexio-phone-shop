const express = require('express')
const router = express.Router()
const User = require('../models/User')
const Cart = require('../models/Cart')
const protect = require('../middleware/auth')
const bcrypt = require('bcryptjs')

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

// ── POST /api/admin/add-admin — Create a new Admin account (Admin-only) ────────
router.post('/add-admin', protect, adminOnly, async (req, res) => {
  try {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are all required' })
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' })
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() })
    if (existing) {
      return res.status(400).json({ message: 'A user with this email already exists' })
    }

    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)

    const newAdmin = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: 'admin',
    })

    res.status(201).json({
      message: 'Admin account created successfully',
      user: {
        _id: newAdmin._id,
        name: newAdmin.name,
        email: newAdmin.email,
        role: newAdmin.role,
        createdAt: newAdmin.createdAt,
      },
    })
  } catch (err) {
    console.error('❌ Add admin error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

module.exports = router