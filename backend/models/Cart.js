const mongoose = require('mongoose')

const cartItemSchema = new mongoose.Schema({
  productId: {
    type: String,
    required: true,
  },
  name: { type: String, required: true },
  brand: { type: String },
  price: { type: Number, required: true },
  image: { type: String },
  quantity: { type: Number, required: true, default: 1, min: 1 },

  // 👇 NEW: selected variant + static specs snapshot
  color: { type: String, default: '' },
  storage: { type: String, default: '' },
  specs: [
    {
      label: { type: String },
      value: { type: String },
      icon: { type: String },
    },
  ],
})

const cartSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    items: [cartItemSchema],
  },
  { timestamps: true }
)

module.exports = mongoose.model('Cart', cartSchema)