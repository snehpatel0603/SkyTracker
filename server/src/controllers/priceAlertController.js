const priceAlertService = require('../services/priceAlertService');

exports.getUserAlerts = async (req, res, next) => {
  try {
    const alerts = await priceAlertService.getUserAlerts(req.user._id);
    res.json({ success: true, data: alerts });
  } catch (error) {
    next(error);
  }
};

exports.createAlert = async (req, res, next) => {
  try {
    const { originCode, destinationCode, targetPrice, expiresAt } = req.body;
    const alert = await priceAlertService.createAlert({
      userId: req.user._id,
      originCode,
      destinationCode,
      targetPrice,
      expiresAt,
    });
    res.status(201).json({ success: true, data: alert });
  } catch (error) {
    next(error);
  }
};

exports.deleteAlert = async (req, res, next) => {
  try {
    await priceAlertService.deleteAlert(req.params.id, req.user._id);
    res.json({ success: true, message: 'Alert deleted' });
  } catch (error) {
    next(error);
  }
};

exports.getAvailableRoutes = async (req, res, next) => {
  try {
    const routes = await priceAlertService.getAvailableRoutes();
    res.json({ success: true, data: routes });
  } catch (error) {
    next(error);
  }
};

exports.checkAlerts = async (req, res, next) => {
  try {
    const count = await priceAlertService.checkAndUpdateAlerts();
    res.json({ success: true, message: `Checked ${count} alerts` });
  } catch (error) {
    next(error);
  }
};
