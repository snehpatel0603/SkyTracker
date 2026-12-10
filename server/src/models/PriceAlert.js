const mongoose = require('mongoose');

const priceAlertSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required'],
  },
  originCode: {
    type: String,
    required: [true, 'Origin airport code is required'],
    uppercase: true,
    trim: true,
    minlength: 3,
    maxlength: 3,
  },
  destinationCode: {
    type: String,
    required: [true, 'Destination airport code is required'],
    uppercase: true,
    trim: true,
    minlength: 3,
    maxlength: 3,
  },
  targetPrice: {
    type: Number,
    required: [true, 'Target price is required'],
    min: [1, 'Target price must be at least $1'],
  },
  currentPrice: {
    type: Number,
    default: null,
  },
  priceHistory: [
    {
      price: Number,
      checkedAt: { type: Date, default: Date.now },
    },
  ],
  expiresAt: {
    type: Date,
    required: [true, 'Expiry date is required'],
  },
  status: {
    type: String,
    enum: ['active', 'triggered', 'expired'],
    default: 'active',
  },
  triggeredAt: {
    type: Date,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

priceAlertSchema.index({ user: 1 });
priceAlertSchema.index({ status: 1 });
priceAlertSchema.index({ expiresAt: 1 });

module.exports = mongoose.model('PriceAlert', priceAlertSchema);
