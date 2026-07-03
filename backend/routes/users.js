const express = require('express')
const router = express.Router()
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

// GET /api/users — All users (admin only)
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find({}).sort({ createdAt: -1 }).select('-password')
    res.json({ users })
  } catch (err) {
    console.error('❌ Get users error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// DELETE /api/users/:id — Delete user (admin only)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
    if (!user) return res.status(404).json({ message: 'User not found' })
    if (user.role === 'admin') {
      return res.status(400).json({ message: 'Cannot delete admin accounts' })
    }
    await User.findByIdAndDelete(req.params.id)
    res.json({ message: 'User deleted' })
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

module.exports = router