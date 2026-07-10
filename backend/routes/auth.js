const express = require('express')
const router = express.Router()
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')
const upload = require('../middleware/upload')
const User = require('../models/User')
const protect = require('../middleware/auth')

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' })
}

// ── POST /api/auth/register ───────────────────────────────────────────────────
// Note: Public registration ALWAYS creates role: 'user'.
// Admin accounts are created only via the seed script (see seedAdmin.js)
router.post('/register', async (req, res) => {
  try {
    console.log('📥 Register request:', req.body)

    const { name, email, phone, password } = req.body

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: 'All fields are required' })
    }

    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' })
    }

    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)

    const user = await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
      role: 'user', // public register is always a normal customer
    })

    console.log('✅ User created:', user._id)

    res.status(201).json({
      message: 'Registration successful',
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isSuperAdmin: user.isSuperAdmin, // always false for public register
        profilePicture: user.profilePicture || '',
      },
    })
  } catch (err) {
    console.error('❌ Register error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// ── POST /api/auth/login ──────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    console.log('📥 Login request:', req.body)

    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' })
    }

    const user = await User.findOne({ email })
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    console.log('✅ Login successful:', user.name, '| role:', user.role, '| superAdmin:', user.isSuperAdmin)

    res.json({
      message: 'Login successful',
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role, // 👈 frontend uses this to decide where to redirect
        isSuperAdmin: user.isSuperAdmin, // 👈 frontend uses this to show/hide "Add Admin"
        profilePicture: user.profilePicture || '',
      },
    })
  } catch (err) {
    console.error('❌ Login error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// ── GET /api/auth/me — get the logged-in user's own profile ────────────────────
// 👈 NEW: used by the My Account page to load fresh details on page load
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password')
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isSuperAdmin: user.isSuperAdmin,
        profilePicture: user.profilePicture || '',
      },
    })
  } catch (err) {
    console.error('❌ Get profile error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// ── PUT /api/auth/update-profile — logged-in user updates name/email/phone ─────
// 👈 NEW: used by the My Account page's Edit button
router.put('/update-profile', protect, async (req, res) => {
  try {
    const { name, email, phone } = req.body

    if (!name || !email || !phone) {
      return res.status(400).json({ message: 'Name, email and phone are required' })
    }

    // If changing email, make sure the new one isn't already taken by someone else
    const existing = await User.findOne({ email, _id: { $ne: req.userId } })
    if (existing) {
      return res.status(400).json({ message: 'Email already in use by another account' })
    }

    const user = await User.findById(req.userId)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    user.name = name
    user.email = email
    user.phone = phone
    await user.save()

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isSuperAdmin: user.isSuperAdmin,
        profilePicture: user.profilePicture || '',
      },
    })
  } catch (err) {
    console.error('❌ Update profile error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// ── PUT /api/auth/change-password — logged-in user changes their own password ──
router.put('/change-password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Both current and new password are required' })
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' })
    }

    const user = await User.findById(req.userId)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password)
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect' })
    }

    const salt = await bcrypt.genSalt(10)
    user.password = await bcrypt.hash(newPassword, salt)
    await user.save()

    res.json({ message: 'Password updated successfully' })
  } catch (err) {
    console.error('❌ Change password error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

// ── PUT /api/auth/upload-profile-picture — upload/replace profile picture ──────
router.put('/upload-profile-picture', protect, upload.single('profilePicture'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file uploaded' })
    }

    const user = await User.findById(req.userId)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    user.profilePicture = `/uploads/profile-pictures/${req.file.filename}`
    await user.save()

    res.json({
      message: 'Profile picture updated successfully',
      profilePicture: user.profilePicture,
    })
  } catch (err) {
    console.error('❌ Upload profile picture error:', err.message)
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

module.exports = router