const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  email: { type: String, trim: true, lowercase: true, default: '' },
  product: { type: String, required: true, trim: true },
  quantity: { type: Number, min: 1 },
  message: { type: String, trim: true, default: '' },
  status: {
    type: String,
    enum: ['New', 'Contacted', 'Converted', 'Lost'],
    default: 'New',
  },
  notes: {
    type: [{ text: { type: String, required: true }, addedAt: { type: Date, default: Date.now } }],
    default: [],
  },
  followUpDate: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Lead', leadSchema);
