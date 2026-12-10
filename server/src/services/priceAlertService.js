const PriceAlert = require('../models/PriceAlert');
const Flight = require('../models/Flight');

class PriceAlertService {
  async getUserAlerts(userId) {
    return PriceAlert.find({ user: userId }).sort({ createdAt: -1 });
  }

  async createAlert({ userId, originCode, destinationCode, targetPrice, expiresAt }) {
    // Find current cheapest price for this route
    const cheapest = await Flight.findOne({
      'origin.code': originCode.toUpperCase(),
      'destination.code': destinationCode.toUpperCase(),
      status: { $nin: ['cancelled'] },
    }).sort({ price: 1 });

    const currentPrice = cheapest ? cheapest.price : null;

    const alert = await PriceAlert.create({
      user: userId,
      originCode: originCode.toUpperCase(),
      destinationCode: destinationCode.toUpperCase(),
      targetPrice,
      currentPrice,
      expiresAt,
      priceHistory: currentPrice
        ? [{ price: currentPrice, checkedAt: new Date() }]
        : [],
    });

    // Check if already triggered
    if (currentPrice && currentPrice <= targetPrice) {
      alert.status = 'triggered';
      alert.triggeredAt = new Date();
      await alert.save();
    }

    return alert;
  }

  async deleteAlert(alertId, userId) {
    const alert = await PriceAlert.findOneAndDelete({
      _id: alertId,
      user: userId,
    });
    if (!alert) {
      const error = new Error('Alert not found');
      error.statusCode = 404;
      throw error;
    }
    return alert;
  }

  async checkAndUpdateAlerts() {
    // Expire old alerts
    await PriceAlert.updateMany(
      { status: 'active', expiresAt: { $lt: new Date() } },
      { $set: { status: 'expired' } }
    );

    // Get all active alerts
    const alerts = await PriceAlert.find({ status: 'active' });

    for (const alert of alerts) {
      const cheapest = await Flight.findOne({
        'origin.code': alert.originCode,
        'destination.code': alert.destinationCode,
        status: { $nin: ['cancelled'] },
      }).sort({ price: 1 });

      if (!cheapest) continue;

      alert.currentPrice = cheapest.price;
      alert.priceHistory.push({ price: cheapest.price, checkedAt: new Date() });

      // Keep last 50 price checks
      if (alert.priceHistory.length > 50) {
        alert.priceHistory = alert.priceHistory.slice(-50);
      }

      if (cheapest.price <= alert.targetPrice) {
        alert.status = 'triggered';
        alert.triggeredAt = new Date();
      }

      await alert.save();
    }

    return alerts.length;
  }

  async getAvailableRoutes() {
    const routes = await Flight.aggregate([
      { $match: { status: { $nin: ['cancelled'] } } },
      {
        $group: {
          _id: {
            origin: '$origin.code',
            destination: '$destination.code',
          },
          minPrice: { $min: '$price' },
          originCity: { $first: '$origin.city' },
          destinationCity: { $first: '$destination.city' },
        },
      },
      {
        $project: {
          _id: 0,
          originCode: '$_id.origin',
          destinationCode: '$_id.destination',
          originCity: 1,
          destinationCity: 1,
          minPrice: 1,
        },
      },
      { $sort: { originCode: 1, destinationCode: 1 } },
    ]);
    return routes;
  }
}

module.exports = new PriceAlertService();
