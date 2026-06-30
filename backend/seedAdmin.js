// ── One-time script to create the first Admin account ──────────────────────────
// Run this ONCE from the backend folder: node seedAdmin.js
// Admin credentials are read from .env (never hardcoded / never committed)

const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const dotenv = require('dotenv')
const User = require('./models/User')

dotenv.config()

const ADMIN_DATA = {
  name: process.env.ADMIN_NAME,
  email: process.env.ADMIN_EMAIL,
  password: process.env.ADMIN_PASSWORD,
}

async function seedAdmin() {
  try {
    if (!ADMIN_DATA.name || !ADMIN_DATA.email || !ADMIN_DATA.password) {
      console.error('❌ Missing ADMIN_NAME, ADMIN_EMAIL or ADMIN_PASSWORD in .env')
      process.exit(1)
    }

    await mongoose.connect(process.env.MONGO_URI)
    console.log('✅ MongoDB connected')

    const existing = await User.findOne({ email: ADMIN_DATA.email })
    if (existing) {
      console.log('⚠️  Admin already exists:', existing.email)
      process.exit()
    }

    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(ADMIN_DATA.password, salt)

    const admin = await User.create({
      name: ADMIN_DATA.name,
      email: ADMIN_DATA.email,
      password: hashedPassword,
      role: 'admin',
    })

    console.log('🎉 Admin account created successfully!')
    console.log('   Email:', admin.email)
    console.log('   Role:', admin.role)

    process.exit()
  } catch (err) {
    console.error('❌ Seed error:', err.message)
    process.exit(1)
  }
}

seedAdmin()