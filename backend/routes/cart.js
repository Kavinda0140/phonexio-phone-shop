const express = require('express')
const router = express.Router()
const Cart = require('../models/Cart')
const protect = require('../middleware/auth')

// All cart routes require login (protect middleware)

// ── GET /api/cart — Get logged-in user's cart ──────────────────────────────────
router.get('/', protect, async (req, res) => {
  try {
    let cart = await Cart.findOne({ userId: req.userId })

    if (!cart) {
      // No cart yet — return empty
      return res.json({ items: [] })
    }

    res.json({ items: cart.items })
  } catch (err) {
    console.error('❌ Get cart error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// ── POST /api/cart — Add item to cart ───────────────────────────────────────────
router.post('/', protect, async (req, res) => {
  try {
    const { productId, name, brand, price, image, quantity } = req.body

    if (!productId || !name || !price) {
      return res.status(400).json({ message: 'productId, name, and price are required' })
    }

    let cart = await Cart.findOne({ userId: req.userId })

    if (!cart) {
      // Create new cart for this user
      cart = await Cart.create({
        userId: req.userId,
        items: [{ productId, name, brand, price, image, quantity: quantity || 1 }],
      })
    } else {
      // Check if item already exists in cart
      const existingItem = cart.items.find(item => item.productId === productId)

      if (existingItem) {
        existingItem.quantity += quantity || 1
      } else {
        cart.items.push({ productId, name, brand, price, image, quantity: quantity || 1 })
      }

      await cart.save()
    }

    console.log('✅ Item added to cart for user:', req.userId)
    res.status(201).json({ message: 'Item added to cart', items: cart.items })
  } catch (err) {
    console.error('❌ Add to cart error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// ── PUT /api/cart/:productId — Update item quantity ─────────────────────────────
router.put('/:productId', protect, async (req, res) => {
  try {
    const { quantity } = req.body
    const productId = Number(req.params.productId)

    const cart = await Cart.findOne({ userId: req.userId })
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' })
    }

    const item = cart.items.find(item => item.productId === productId)
    if (!item) {
      return res.status(404).json({ message: 'Item not found in cart' })
    }

    if (quantity < 1) {
      // Remove item if quantity drops below 1
      cart.items = cart.items.filter(item => item.productId !== productId)
    } else {
      item.quantity = quantity
    }

    await cart.save()
    res.json({ message: 'Cart updated', items: cart.items })
  } catch (err) {
    console.error('❌ Update cart error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// ── DELETE /api/cart/:productId — Remove item from cart ─────────────────────────
router.delete('/:productId', protect, async (req, res) => {
  try {
    const productId = Number(req.params.productId)

    const cart = await Cart.findOne({ userId: req.userId })
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' })
    }

    cart.items = cart.items.filter(item => item.productId !== productId)
    await cart.save()

    res.json({ message: 'Item removed', items: cart.items })
  } catch (err) {
    console.error('❌ Remove from cart error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// ── DELETE /api/cart — Clear entire cart ─────────────────────────────────────────
router.delete('/', protect, async (req, res) => {
  try {
    await Cart.findOneAndUpdate(
      { userId: req.userId },
      { items: [] }
    )
    res.json({ message: 'Cart cleared', items: [] })
  } catch (err) {
    console.error('❌ Clear cart error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

module.exports = router