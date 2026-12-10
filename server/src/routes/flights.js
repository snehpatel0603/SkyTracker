const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const flightController = require('../controllers/flightController');

const router = express.Router();

const flightValidation = [
  body('flightNumber').trim().notEmpty().withMessage('Flight number is required'),
  body('airline').trim().notEmpty().withMessage('Airline is required'),
  body('origin.city').trim().notEmpty().withMessage('Origin city is required'),
  body('origin.code')
    .trim()
    .isLength({ min: 3, max: 3 })
    .withMessage('Origin code must be 3 characters'),
  body('destination.city').trim().notEmpty().withMessage('Destination city is required'),
  body('destination.code')
    .trim()
    .isLength({ min: 3, max: 3 })
    .withMessage('Destination code must be 3 characters'),
  body('departureTime').isISO8601().withMessage('Valid departure time is required'),
  body('arrivalTime').isISO8601().withMessage('Valid arrival time is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('aircraft').trim().notEmpty().withMessage('Aircraft type is required'),
  body('aircraftCode').optional().trim().isLength({ min: 3, max: 5 }),
  body('totalSeats').isInt({ min: 1 }).withMessage('Total seats must be at least 1'),
  body('availableSeats')
    .isInt({ min: 0 })
    .withMessage('Available seats cannot be negative'),
];

router.get('/', optionalAuth, flightController.getFlights);
router.get('/:id', optionalAuth, flightController.getFlight);
router.post(
  '/',
  protect,
  authorize('admin'),
  flightValidation,
  validate,
  flightController.createFlight
);
router.put(
  '/:id',
  protect,
  authorize('admin'),
  flightController.updateFlight
);
router.delete(
  '/:id',
  protect,
  authorize('admin'),
  flightController.deleteFlight
);

module.exports = router;
