const express = require('express')
const router = express.Router()
const User = require('../models/User')
const Cart = require('../models/Cart')
const Order = require('../models/Order')
const Message = require('../models/Message')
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

// Middleware: only allow the Super Admin (isSuperAdmin: true) — used for creating other admins
const superAdminOnly = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId)
    if (!user || !user.isSuperAdmin) {
      return res.status(403).json({ message: 'Only the Super Admin can perform this action' })
    }
    next()
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message })
  }
}

// ── GET /api/admin/orders — All orders (for Admin Orders page) ──────────────────
router.get('/orders', protect, adminOnly, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('userId', 'name email phone')
      .sort('-createdAt')
    res.json(orders)
  } catch (err) {
    console.error('❌ Admin orders error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// ── PUT /api/admin/orders/:id/status — Update an order's status ─────────────────
router.put('/orders/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body
    const validStatuses = ['pending', 'packed', 'delivered', 'completed', 'cancelled']

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' })
    }

    const order = await Order.findById(req.params.id)
    if (!order) {
      return res.status(404).json({ message: 'Order not found' })
    }

    order.status = status
    await order.save()

    res.json({ message: 'Order status updated', order })
  } catch (err) {
    console.error('❌ Update order status error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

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

// ── GET /api/admin/messages — Admin-only view of contact messages ──────────────
router.get('/messages', protect, adminOnly, async (req, res) => {
  try {
    const messages = await Message.find().sort('-createdAt')
    res.json(messages)
  } catch (err) {
    console.error('❌ Admin messages error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// ── POST /api/admin/messages/:id/reply — Admin reply to a customer message ─────
router.post('/messages/:id/reply', protect, adminOnly, async (req, res) => {
  try {
    const { reply } = req.body
    if (!reply || !reply.trim()) {
      return res.status(400).json({ message: 'Reply message is required' })
    }

    const originalMessage = await Message.findById(req.params.id)
    if (!originalMessage) {
      return res.status(404).json({ message: 'Message not found' })
    }

    const adminUser = await User.findById(req.userId)
    const replyMessage = await Message.create({
      name: adminUser?.name || 'Admin',
      email: originalMessage.email,
      message: reply.trim(),
      userId: req.userId,
      sender: 'admin',
      replyTo: originalMessage._id,
    })

    res.status(201).json({ message: 'Reply sent successfully', data: replyMessage })
  } catch (err) {
    console.error('❌ Admin reply error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// ── POST /api/admin/add-admin — Create a new Admin account (Super Admin-only) ────
router.post('/add-admin', protect, superAdminOnly, async (req, res) => {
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
      isSuperAdmin: false, // 👈 admins created from the panel are never Super Admin
    })

    res.status(201).json({
      message: 'Admin account created successfully',
      user: {
        _id: newAdmin._id,
        name: newAdmin.name,
        email: newAdmin.email,
        role: newAdmin.role,
        isSuperAdmin: newAdmin.isSuperAdmin,
        createdAt: newAdmin.createdAt,
      },
    })
  } catch (err) {
    console.error('❌ Add admin error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

module.exports = router