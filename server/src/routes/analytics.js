const express = require('express');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const analyticsController = require('../controllers/analyticsController');

const router = express.Router();

router.get('/overview', optionalAuth, analyticsController.getOverview);
router.get('/revenue', protect, authorize('admin'), analyticsController.getRevenue);
router.get('/payments', protect, authorize('admin'), analyticsController.getPaymentLedger);
router.get('/routes', optionalAuth, analyticsController.getTopRoutes);
router.get('/status', optionalAuth, analyticsController.getFlightsByStatus);

module.exports = router;
