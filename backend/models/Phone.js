const mongoose = require('mongoose')

const phoneSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    brand: {
      type: String,
      required: true,
      default: 'Phonexio Original',
    },
    description: {
      type: String,
      default: '',
    },
    basePrice: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['live', 'draft', 'archived'],
      default: 'draft',
    },
    storageOptions: [
      {
        label: { type: String, required: true },
        priceModifier: { type: Number, default: 0 },
      },
    ],
    colors: [
      {
        name: { type: String, required: true },
        hex: { type: String, required: true },
        priceModifier: { type: Number, default: 0 },
      },
    ],
    // 👇 NEW: stock tracked per storage+color combination
    // e.g. { storageLabel: '256GB', colorName: 'Titanium', stockCount: 5 }
    variants: [
      {
        storageLabel: { type: String, required: true },
        colorName: { type: String, required: true },
        stockCount: { type: Number, default: 0, min: 0 },
      },
    ],
    specs: {
      processor: { type: String, default: '' },
      displayType: { type: String, default: '' },
      batteryCapacity: { type: String, default: '' },
      osVersion: { type: String, default: '' },
    },
    images: {
      type: [String], // image URLs (uploaded files later)
      default: [],
    },
    isNewArrival: {
      type: Boolean,
      default: false,
    },
    // 👇 stockCount is now an auto-calculated TOTAL (sum of all variant stock)
    // kept for backward compatibility with product cards / listings
    stockCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
)

module.exports = mongoose.model('Phone', phoneSchema)