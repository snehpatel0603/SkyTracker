const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const bookingController = require('../controllers/bookingController');

const router = express.Router();

router.get('/', protect, bookingController.getUserBookings);
router.get('/all', protect, authorize('admin'), bookingController.getAllBookings);
router.get('/:id/pdf', protect, bookingController.getBookingPdf);
router.get('/:id', protect, bookingController.getBooking);
router.get('/:id/destination-info', protect, bookingController.getDestinationInfo);

router.post(
  '/',
  protect,
  [
    body('flight').isMongoId().withMessage('Valid flight ID is required'),
    body('seatClass')
      .isIn(['economy', 'business', 'first'])
      .withMessage('Seat class must be economy, business, or first'),
    body('paymentMethod')
      .optional()
      .isIn(['card', 'paypal'])
      .withMessage('Payment method must be card or paypal'),
    body('cardLast4')
      .optional()
      .isLength({ min: 4, max: 4 })
      .withMessage('Card last 4 must be exactly 4 digits'),
    body('baggage.checkedBags')
      .optional()
      .isInt({ min: 0, max: 4 })
      .withMessage('Checked bags must be between 0 and 4'),
    body('baggage.cabinBags')
      .optional()
      .isInt({ min: 0, max: 2 })
      .withMessage('Cabin bags must be between 0 and 2'),
    body('baggage.priorityBoarding')
      .optional()
      .isBoolean()
      .withMessage('Priority boarding must be true or false'),
    body('passengers')
      .isArray({ min: 1 })
      .withMessage('At least one passenger is required'),
    body('passengers.*.name')
      .trim()
      .notEmpty()
      .withMessage('Passenger name is required'),
    body('passengers.*.passportNumber')
      .trim()
      .notEmpty()
      .withMessage('Passport number is required'),
    body('passengers.*.seatNumber')
      .trim()
      .notEmpty()
      .withMessage('Seat number is required'),
  ],
  validate,
  bookingController.createBooking
);

router.put('/:id/cancel', protect, bookingController.cancelBooking);

module.exports = router;
