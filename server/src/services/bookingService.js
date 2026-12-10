const Booking = require('../models/Booking');
const Flight = require('../models/Flight');
const User = require('../models/User');

const SEAT_CLASS_MULTIPLIERS = {
  economy: 1,
  business: 2.5,
  first: 4,
};

const BAGGAGE_PRICING = {
  checkedBag: 45,
  cabinBag: 18,
  priorityBoarding: 24,
};

class BookingService {
  async getUserBookings(userId) {
    const bookings = await Booking.find({ user: userId })
      .populate('flight')
      .sort({ createdAt: -1 });
    return bookings;
  }

  async getAllBookings() {
    const bookings = await Booking.find()
      .populate('flight')
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    return bookings;
  }

  async getBookingById(bookingId, userId, isAdmin) {
    const booking = await Booking.findById(bookingId)
      .populate('flight')
      .populate('user', 'name email');

    if (!booking) {
      const error = new Error('Booking not found');
      error.statusCode = 404;
      throw error;
    }

    const bookingUserId =
      typeof booking.user === 'object' && booking.user?._id
        ? booking.user._id.toString()
        : booking.user.toString();

    if (!isAdmin && bookingUserId !== userId.toString()) {
      const error = new Error('Not authorized to view this booking');
      error.statusCode = 403;
      throw error;
    }

    return booking;
  }

  async createBooking({
    userId,
    flightId,
    passengers,
    seatClass,
    paymentMethod,
    cardLast4,
    baggage,
  }) {
    const flight = await Flight.findById(flightId);
    if (!flight) {
      const error = new Error('Flight not found');
      error.statusCode = 404;
      throw error;
    }

    if (flight.status === 'cancelled') {
      const error = new Error('Cannot book a cancelled flight');
      error.statusCode = 400;
      throw error;
    }

    const passengerCount = passengers.length;
    if (flight.availableSeats < passengerCount) {
      const error = new Error(
        `Not enough available seats. Requested: ${passengerCount}, Available: ${flight.availableSeats}`
      );
      error.statusCode = 400;
      throw error;
    }

    const selectedSeats = passengers.map((passenger) => passenger.seatNumber.toUpperCase());
    if (new Set(selectedSeats).size !== selectedSeats.length) {
      const error = new Error('Each passenger must have a unique seat');
      error.statusCode = 400;
      throw error;
    }

    const seatInventory = new Map(
      flight.seatMap.map((seat) => [seat.seatNumber, seat])
    );

    for (const seatNumber of selectedSeats) {
      const seat = seatInventory.get(seatNumber);
      if (!seat) {
        const error = new Error(`Seat ${seatNumber} does not exist on this aircraft`);
        error.statusCode = 400;
        throw error;
      }

      if (seat.cabinClass !== seatClass) {
        const error = new Error(`Seat ${seatNumber} is not in ${seatClass} class`);
        error.statusCode = 400;
        throw error;
      }

      if (seat.status !== 'available') {
        const error = new Error(`Seat ${seatNumber} is no longer available`);
        error.statusCode = 400;
        throw error;
      }
    }

    const normalizedBaggage = {
      checkedBags: Math.max(0, Number(baggage?.checkedBags || 0)),
      cabinBags: Math.max(0, Number(baggage?.cabinBags || 1)),
      priorityBoarding: Boolean(baggage?.priorityBoarding),
    };

    const multiplier = SEAT_CLASS_MULTIPLIERS[seatClass] || 1;
    const fareTotal = flight.price * multiplier * passengerCount;
    const baggageTotal =
      normalizedBaggage.checkedBags * BAGGAGE_PRICING.checkedBag +
      Math.max(0, normalizedBaggage.cabinBags - 1) * BAGGAGE_PRICING.cabinBag +
      (normalizedBaggage.priorityBoarding ? BAGGAGE_PRICING.priorityBoarding * passengerCount : 0);
    const totalPrice = fareTotal + baggageTotal;

    // Process payment (simulated - in production use Stripe/PayPal API)
    const resolvedPaymentMethod = paymentMethod || 'card';

    const paymentResult = await this.processPayment({
      amount: totalPrice,
      method: resolvedPaymentMethod,
      cardLast4: resolvedPaymentMethod === 'card' ? (cardLast4 || '4242') : null,
    });

    if (!paymentResult.success) {
      const error = new Error('Payment failed: ' + paymentResult.message);
      error.statusCode = 402;
      throw error;
    }

    const user = await User.findById(userId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    const booking = await Booking.create({
      user: userId,
      flight: flightId,
      contactEmail: user.email.toLowerCase(),
      passengers: passengers.map((passenger) => ({
        ...passenger,
        seatNumber: passenger.seatNumber.toUpperCase(),
        passportNumber: passenger.passportNumber.toUpperCase(),
      })),
      baggage: normalizedBaggage,
      seatClass,
      totalPrice,
      paymentMethod: resolvedPaymentMethod,
      cardLast4: resolvedPaymentMethod === 'card' ? (cardLast4 || '4242') : null,
      paymentStatus: 'completed',
    });

    flight.seatMap = flight.seatMap.map((seat) => {
      if (selectedSeats.includes(seat.seatNumber)) {
        return {
          ...seat.toObject(),
          status: 'booked',
        };
      }
      return seat;
    });
    flight.availableSeats = flight.seatMap.filter((seat) => seat.status === 'available').length;
    await flight.save();

    await booking.populate('flight');
    await booking.populate('user', 'name email');

    return booking;
  }

  async processPayment({ amount, method, cardLast4 }) {
    // Simulated payment processing
    // In production, integrate with Stripe:
    //   const paymentIntent = await stripe.paymentIntents.create({
    //     amount: Math.round(amount * 100),
    //     currency: 'usd',
    //     payment_method: paymentMethodId,
    //     confirm: true,
    //   });

    // Simulate processing delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Simulate random failure (2% chance) for realism
    if (Math.random() < 0.02) {
      return { success: false, message: 'Card declined. Please try another card.' };
    }

    return {
      success: true,
      transactionId: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 8).toUpperCase()}`,
      method,
      cardLast4,
    };
  }

  async cancelBooking(bookingId, userId, isAdmin) {
    const booking = await Booking.findById(bookingId)
      .populate('flight')
      .populate('user', 'name email');

    if (!booking) {
      const error = new Error('Booking not found');
      error.statusCode = 404;
      throw error;
    }

    const bookingUserId =
      typeof booking.user === 'object' && booking.user?._id
        ? booking.user._id.toString()
        : booking.user.toString();

    if (!isAdmin && bookingUserId !== userId.toString()) {
      const error = new Error('Not authorized to cancel this booking');
      error.statusCode = 403;
      throw error;
    }

    if (booking.status === 'cancelled') {
      const error = new Error('Booking is already cancelled');
      error.statusCode = 400;
      throw error;
    }

    booking.status = 'cancelled';
    booking.paymentStatus = 'refunded';
    booking.cancelledAt = new Date();
    await booking.save();

    const passengerCount = booking.passengers.length;
    const flight = await Flight.findById(booking.flight._id);
    if (flight) {
      const bookedSeats = booking.passengers.map((passenger) => passenger.seatNumber.toUpperCase());
      flight.seatMap = flight.seatMap.map((seat) => {
        if (bookedSeats.includes(seat.seatNumber) && seat.status === 'booked') {
          return {
            ...seat.toObject(),
            status: 'available',
          };
        }
        return seat;
      });
      flight.availableSeats = flight.seatMap.filter((seat) => seat.status === 'available').length;
      await flight.save();
    }
    return booking;
  }
}

module.exports = new BookingService();
