const mongoose = require('mongoose')

const messageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    sender: { type: String, enum: ['customer', 'admin'], default: 'customer' },
    replyTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
  },
  { timestamps: true }
)

module.exports = mongoose.model('Message', messageSchema)
