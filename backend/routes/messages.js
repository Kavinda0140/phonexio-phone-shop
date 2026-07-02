const express = require('express')
const jwt = require('jsonwebtoken')
const router = express.Router()
const Message = require('../models/Message')
const User = require('../models/User')
const protect = require('../middleware/auth')

const getUserIdFromToken = (req) => {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null

  const token = authHeader.split(' ')[1]
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    return decoded.id
  } catch (err) {
    return null
  }
}

router.post('/', async (req, res) => {
  try {
    const { name, email, message } = req.body
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Name, email and message are required' })
    }

    const userId = getUserIdFromToken(req)
    const savedMessage = await Message.create({
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
      userId: userId || undefined,
    })

    res.status(201).json({ message: 'Message sent successfully', data: savedMessage })
  } catch (err) {
    console.error('❌ Save contact message error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    const messages = await Message.find({
      $or: [
        { userId: req.userId },
        { email: user.email },
      ],
    }).sort('-createdAt')

    res.json(messages)
  } catch (err) {
    console.error('❌ Fetch user messages error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

module.exports = router
