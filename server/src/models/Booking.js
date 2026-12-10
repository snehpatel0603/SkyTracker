const mongoose = require('mongoose');
const crypto = require('crypto');

const passengerSchema = new mongoose.Schema(
    {
      name: {
        type: String,
        required: [true, 'Passenger name is required'],
        trim: true,
      },
      passportNumber: {
        type: String,
        required: [true, 'Passport number is required'],
        trim: true,
        uppercase: true,
      },
      seatNumber: {
        type: String,
        required: [true, 'Seat number is required'],
        trim: true,
        uppercase: true,
      },
    },
    { _id: false }
);

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required'],
  },
  flight: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Flight',
    required: [true, 'Flight is required'],
  },
  passengers: {
    type: [passengerSchema],
    validate: {
      validator: function (val) {
        return val.length > 0;
      },
      message: 'At least one passenger is required',
    },
  },
  baggage: {
    checkedBags: {
      type: Number,
      min: 0,
      max: 4,
      default: 0,
    },
    cabinBags: {
      type: Number,
      min: 0,
      max: 2,
      default: 1,
    },
    priorityBoarding: {
      type: Boolean,
      default: false,
    },
  },
  status: {
    type: String,
    enum: ['confirmed', 'cancelled', 'checked-in'],
    default: 'confirmed',
  },
  seatClass: {
    type: String,
    enum: ['economy', 'business', 'first'],
    required: [true, 'Seat class is required'],
  },
  contactEmail: {
    type: String,
    required: [true, 'Contact email is required'],
    trim: true,
    lowercase: true,
  },
  totalPrice: {
    type: Number,
    required: [true, 'Total price is required'],
    min: [0, 'Total price cannot be negative'],
  },
  bookingReference: {
    type: String,
    unique: true,
  },
  paymentMethod: {
    type: String,
    enum: ['card', 'paypal'],
    default: 'card',
  },
  cardLast4: {
    type: String,
    default: null,
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'refunded', 'failed'],
    default: 'completed',
  },
  emailSent: {
    type: Boolean,
    default: false,
  },
  emailPreviewUrl: {
    type: String,
    default: null,
  },
  cancelledAt: {
    type: Date,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Generate unique booking reference before saving
bookingSchema.pre('save', function (next) {
  if (!this.bookingReference) {
    const randomPart = crypto.randomBytes(4).toString('hex').toUpperCase();
    this.bookingReference = `SKY-${randomPart}`;
  }
  next();
});

bookingSchema.index({ user: 1 });
bookingSchema.index({ flight: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
