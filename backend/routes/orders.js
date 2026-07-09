const express = require('express')
const router = express.Router()
const Order = require('../models/Order')
const Cart = require('../models/Cart')
const protect = require('../middleware/auth')
const authMiddleware = require('../middleware/auth')
const Phone = require('../models/Phone')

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

    // 👇 NEW: deduct purchased quantity from the phone's stock
    for (const item of items) {
      const phone = await Phone.findById(item.productId)
      if (!phone) continue

      if (item.color && item.storage && phone.variants?.length > 0) {
        // Reduce stock on the specific storage+color variant that was purchased
        const variant = phone.variants.find(
          (v) => v.colorName === item.color && v.storageLabel === item.storage
        )
        if (variant) {
          variant.stockCount = Math.max(0, variant.stockCount - item.quantity)
        }
        // Recalculate the total stockCount from all variants
        phone.stockCount = phone.variants.reduce((sum, v) => sum + (v.stockCount || 0), 0)
      } else {
        // Fallback for phones without variant data — deduct directly from the total
        phone.stockCount = Math.max(0, (phone.stockCount || 0) - item.quantity)
      }

      await phone.save({ validateModifiedOnly: true })
    }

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

// GET /api/orders/my-orders - logged in user's own orders
router.get('/my-orders', authMiddleware, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.userId }).sort({ createdAt: -1 })
    res.json(orders)
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch orders' })
  }
})

module.exports = router