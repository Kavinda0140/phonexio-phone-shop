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
    storageOptions: {
      type: [String], // e.g. ['128GB', '256GB', '512GB', '1TB']
      default: [],
    },
    colors: [
      {
        name: { type: String, required: true },
        hex: { type: String, required: true },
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