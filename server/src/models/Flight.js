const mongoose = require('mongoose');

const seatSchema = new mongoose.Schema(
  {
    row: {
      type: Number,
      required: true,
    },
    seatNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    cabinClass: {
      type: String,
      enum: ['economy', 'business', 'first'],
      required: true,
    },
    position: {
      type: String,
      enum: ['window', 'middle', 'aisle'],
      required: true,
    },
    status: {
      type: String,
      enum: ['available', 'held', 'booked'],
      default: 'available',
    },
  },
  { _id: false }
);

const flightSchema = new mongoose.Schema({
  flightNumber: {
    type: String,
    required: [true, 'Flight number is required'],
    trim: true,
    uppercase: true,
  },
  airline: {
    type: String,
    required: [true, 'Airline name is required'],
    trim: true,
  },
  origin: {
    city: {
      type: String,
      required: [true, 'Origin city is required'],
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Origin airport code is required'],
      trim: true,
      uppercase: true,
      minlength: 3,
      maxlength: 3,
    },
  },
  destination: {
    city: {
      type: String,
      required: [true, 'Destination city is required'],
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Destination airport code is required'],
      trim: true,
      uppercase: true,
      minlength: 3,
      maxlength: 3,
    },
  },
  departureTime: {
    type: Date,
    required: [true, 'Departure time is required'],
  },
  arrivalTime: {
    type: Date,
    required: [true, 'Arrival time is required'],
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative'],
  },
  status: {
    type: String,
    enum: ['scheduled', 'boarding', 'in-flight', 'landed', 'cancelled', 'delayed'],
    default: 'scheduled',
  },
  aircraft: {
    type: String,
    required: [true, 'Aircraft type is required'],
    trim: true,
  },
  aircraftCode: {
    type: String,
    required: [true, 'Aircraft code is required'],
    trim: true,
    uppercase: true,
  },
  totalSeats: {
    type: Number,
    required: [true, 'Total seats is required'],
    min: [1, 'Must have at least 1 seat'],
  },
  availableSeats: {
    type: Number,
    required: [true, 'Available seats is required'],
    min: [0, 'Available seats cannot be negative'],
  },
  gate: {
    type: String,
    trim: true,
    default: null,
  },
  terminal: {
    type: String,
    trim: true,
    default: null,
  },
  seatMap: {
    type: [seatSchema],
    default: [],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

flightSchema.index({ flightNumber: 1 });
flightSchema.index({ status: 1 });
flightSchema.index({ 'origin.code': 1 });
flightSchema.index({ 'destination.code': 1 });
flightSchema.index({ departureTime: 1 });

module.exports = mongoose.model('Flight', flightSchema);
