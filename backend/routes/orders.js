const express = require('express')
const router = express.Router()
const Order = require('../models/Order')
const Cart = require('../models/Cart')
const protect = require('../middleware/auth')

// ── POST /api/orders — Place order ──────────────────────────────────────────
router.post('/', protect, async (req, res) => {
  try {
    const { items, shipping, paymentMethod, subtotal, shipping_cost, tax, total } = req.body

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'No items in order' })
    }
    if (!shipping?.firstName || !shipping?.address) {
      return res.status(400).json({ message: 'Shipping address required' })
    }

    const order = await Order.create({
      userId: req.userId,
      items,
      shipping,
      paymentMethod,
      subtotal,
      shipping_cost,
      tax,
      total,
    })

    // Clear the user's cart after placing order
    await Cart.findOneAndUpdate({ userId: req.userId }, { items: [] })

    console.log('✅ Order placed:', order._id)
    res.status(201).json({ message: 'Order placed successfully', order })
  } catch (err) {
    console.error('❌ Order error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// ── GET /api/orders/my — User's own orders ───────────────────────────────────
router.get('/my', protect, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.userId }).sort({ createdAt: -1 })
    res.json({ orders })
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

module.exports = router