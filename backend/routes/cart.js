const express = require('express')
const router = express.Router()
const Cart = require('../models/Cart')
const protect = require('../middleware/auth')

// GET /api/cart
router.get('/', protect, async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.userId })
    res.json({ items: cart ? cart.items : [] })
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// POST /api/cart — Add item
router.post('/', protect, async (req, res) => {
  try {
    const { productId, name, brand, price, image, quantity, color, storage, specs } = req.body
    if (!productId || !name || !price) {
      return res.status(400).json({ message: 'productId, name, and price required' })
    }

    const pid = productId.toString()
    const itemColor = color || ''
    const itemStorage = storage || ''

    let cart = await Cart.findOne({ userId: req.userId })

    const newItemData = {
      productId: pid,
      name,
      brand,
      price,
      image,
      quantity: quantity || 1,
      color: itemColor,
      storage: itemStorage,
      specs: specs || [],
    }

    if (!cart) {
      cart = await Cart.create({
        userId: req.userId,
        items: [newItemData],
      })
    } else {
      // 👇 Match by productId + color + storage — different variants of the
      // same phone are treated as separate cart lines instead of merging.
      const existing = cart.items.find(
        (i) => i.productId === pid && i.color === itemColor && i.storage === itemStorage
      )
      if (existing) {
        existing.quantity += quantity || 1
      } else {
        cart.items.push(newItemData)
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

// PUT /api/cart/:productId — Update quantity
router.put('/:productId', protect, async (req, res) => {
  try {
    const { quantity } = req.body
    const pid = req.params.productId.toString()

    const cart = await Cart.findOne({ userId: req.userId })
    if (!cart) return res.status(404).json({ message: 'Cart not found' })

    const item = cart.items.find(i => i.productId === pid)
    if (!item) return res.status(404).json({ message: 'Item not found in cart' })

    if (quantity < 1) {
      cart.items = cart.items.filter(i => i.productId !== pid)
    } else {
      item.quantity = quantity
    }

    await cart.save()
    res.json({ message: 'Cart updated', items: cart.items })
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// DELETE /api/cart/:productId — Remove item
router.delete('/:productId', protect, async (req, res) => {
  try {
    const pid = req.params.productId.toString()
    const cart = await Cart.findOne({ userId: req.userId })
    if (!cart) return res.status(404).json({ message: 'Cart not found' })

    cart.items = cart.items.filter(i => i.productId !== pid)
    await cart.save()
    res.json({ message: 'Item removed', items: cart.items })
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// DELETE /api/cart — Clear cart
router.delete('/', protect, async (req, res) => {
  try {
    await Cart.findOneAndUpdate({ userId: req.userId }, { items: [] })
    res.json({ message: 'Cart cleared', items: [] })
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

module.exports = router