const analyticsService = require('../services/analyticsService');

exports.getOverview = async (req, res, next) => {
  try {
    const overview = await analyticsService.getOverview();

    res.status(200).json({
      success: true,
      data: overview,
    });
  } catch (error) {
    next(error);
  }
};

exports.getRevenue = async (req, res, next) => {
  try {
    const revenue = await analyticsService.getMonthlyRevenue();

    res.status(200).json({
      success: true,
      data: revenue,
    });
  } catch (error) {
    next(error);
  }
};

exports.getPaymentLedger = async (req, res, next) => {
  try {
    const ledger = await analyticsService.getPaymentLedger();

    res.status(200).json({
      success: true,
      data: ledger,
    });
  } catch (error) {
    next(error);
  }
};

exports.getTopRoutes = async (req, res, next) => {
  try {
    const routes = await analyticsService.getTopRoutes();

    res.status(200).json({
      success: true,
      data: routes,
    });
  } catch (error) {
    next(error);
  }
};

exports.getFlightsByStatus = async (req, res, next) => {
  try {
    const statuses = await analyticsService.getFlightsByStatus();

    res.status(200).json({
      success: true,
      data: statuses,
    });
  } catch (error) {
    next(error);
  }
};
