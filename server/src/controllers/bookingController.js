const bookingService = require('../services/bookingService');
const destinationService = require('../services/destinationService');
const { generateBookingPdf } = require('../utils/pdfGenerator');
const {
  emitBookingConfirmation,
  emitBookingUpdate,
  emitUserBookingUpdate,
  emitFlightUpdate,
} = require('../socket');

exports.getUserBookings = async (req, res, next) => {
  try {
    const bookings = await bookingService.getUserBookings(req.user._id);

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllBookings = async (req, res, next) => {
  try {
    const bookings = await bookingService.getAllBookings();

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

exports.getBooking = async (req, res, next) => {
  try {
    const booking = await bookingService.getBookingById(
      req.params.id,
      req.user._id,
      req.user.role === 'admin'
    );

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

exports.getDestinationInfo = async (req, res, next) => {
  try {
    const booking = await bookingService.getBookingById(
      req.params.id,
      req.user._id,
      req.user.role === 'admin'
    );

    const info = await destinationService.getDestinationInfo({
      originCode: booking.flight.origin.code,
      destinationCode: booking.flight.destination.code,
    });

    res.status(200).json({
      success: true,
      data: info,
    });
  } catch (error) {
    next(error);
  }
};

exports.getBookingPdf = async (req, res, next) => {
  try {
    const booking = await bookingService.getBookingById(
      req.params.id,
      req.user._id,
      req.user.role === 'admin'
    );

    const user = booking.user?.name ? booking.user : req.user;
    const pdf = generateBookingPdf({
      booking,
      user,
      flight: booking.flight,
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${booking.bookingReference}.pdf"`);
    res.send(pdf);
  } catch (error) {
    next(error);
  }
};

exports.createBooking = async (req, res, next) => {
  try {
    const { flight, passengers, seatClass, paymentMethod, cardLast4, baggage } = req.body;

    const booking = await bookingService.createBooking({
      userId: req.user._id,
      flightId: flight,
      passengers,
      seatClass,
      paymentMethod,
      cardLast4,
      baggage,
    });

    emitBookingConfirmation(req.user._id.toString(), booking);
    emitUserBookingUpdate(req.user._id.toString(), booking);
    emitBookingUpdate(booking);
    emitFlightUpdate(booking.flight);

    res.status(201).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

exports.cancelBooking = async (req, res, next) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const booking = await bookingService.cancelBooking(
      req.params.id,
      req.user._id,
      isAdmin
    );

    const bookingUserId =
      typeof booking.user === 'object' && booking.user?._id
        ? booking.user._id.toString()
        : booking.user.toString();

    emitUserBookingUpdate(bookingUserId, booking);
    emitBookingUpdate(booking);
    emitFlightUpdate(booking.flight);

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};
