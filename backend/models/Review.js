const mongoose = require('mongoose')

const reviewSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true }, // snapshot of the reviewer's name
    rating: { type: Number, required: true, min: 1, max: 5 },
    text: { type: String, required: true, trim: true },
  },
  { timestamps: true }
)

// One review per user per product — resubmitting updates the existing review
reviewSchema.index({ productId: 1, userId: 1 }, { unique: true })

module.exports = mongoose.model('Review', reviewSchema)