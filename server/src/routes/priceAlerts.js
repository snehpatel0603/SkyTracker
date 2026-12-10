const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, optionalAuth } = require('../middleware/auth');
const priceAlertController = require('../controllers/priceAlertController');

const router = express.Router();

router.get('/routes', optionalAuth, priceAlertController.getAvailableRoutes);

router.get('/', protect, priceAlertController.getUserAlerts);

router.post(
  '/',
  protect,
  [
    body('originCode')
      .trim()
      .isLength({ min: 3, max: 3 })
      .withMessage('Origin code must be 3 characters'),
    body('destinationCode')
      .trim()
      .isLength({ min: 3, max: 3 })
      .withMessage('Destination code must be 3 characters'),
    body('targetPrice')
      .isFloat({ min: 1 })
      .withMessage('Target price must be at least $1'),
    body('expiresAt')
      .isISO8601()
      .withMessage('Valid expiry date is required'),
  ],
  validate,
  priceAlertController.createAlert
);

router.delete('/:id', protect, priceAlertController.deleteAlert);

module.exports = router;
