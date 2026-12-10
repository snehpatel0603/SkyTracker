const priceAlertService = require('../services/priceAlertService');

let intervalId = null;

const INTERVAL_MS = 5 * 60 * 1000; // Check every 5 minutes

const startPriceChecker = () => {
  console.log('Price checker cron started (every 5 minutes)');

  // Run immediately on startup
  runCheck();

  intervalId = setInterval(runCheck, INTERVAL_MS);
};

const runCheck = async () => {
  try {
    const count = await priceAlertService.checkAndUpdateAlerts();
    if (count > 0) {
      console.log(`Price checker: processed ${count} active alerts`);
    }
  } catch (error) {
    console.error('Price checker error:', error.message);
  }
};

const stopPriceChecker = () => {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
};

module.exports = { startPriceChecker, stopPriceChecker };
