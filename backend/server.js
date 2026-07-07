const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const dotenv = require('dotenv')
const path = require('path')
const authRoutes = require('./routes/auth')
const cartRoutes = require('./routes/cart')
const adminRoutes = require('./routes/admin')
const reviewRoutes = require('./routes/reviews')
const messageRoutes = require('./routes/messages')
const phoneRoutes = require('./routes/phones')
const userRoutes = require('./routes/users')
const orderRoutes = require('./routes/orders')

dotenv.config()

const app = express()

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}))
app.use(express.json({ limit: '10mb' }))

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/cart', cartRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/reviews', reviewRoutes)
app.use('/api/messages', messageRoutes)
app.use('/api/phones', phoneRoutes)
app.use('/api/users', userRoutes)
app.use('/api/orders', orderRoutes)

// Test route
app.get('/', (req, res) => {
  res.json({ message: 'PhoneXio API running ✅' })
})

// MongoDB Connect + Start server
const PORT = process.env.PORT || 5000

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected successfully')
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`)
    })
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message)
    process.exit(1)
  })