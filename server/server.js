require('dotenv').config();

const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./src/config/db');
const config = require('./src/config');
const errorHandler = require('./src/middleware/errorHandler');
const { initSocket } = require('./src/socket');
const { startPriceChecker } = require('./src/cron/priceChecker');
const { initTransporter } = require('./src/services/emailService');

const authRoutes = require('./src/routes/auth');
const flightRoutes = require('./src/routes/flights');
const bookingRoutes = require('./src/routes/bookings');
const analyticsRoutes = require('./src/routes/analytics');
const priceAlertRoutes = require('./src/routes/priceAlerts');

const app = express();
const server = http.createServer(app);

initSocket(server);

app.use(helmet());
app.use(cors({ origin: config.clientURL, credentials: true }));
app.use(express.json());
if (config.nodeEnv === 'development') {
  app.use(morgan('dev'));
}

app.use('/api/auth', authRoutes);
app.use('/api/flights', flightRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/price-alerts', priceAlertRoutes);

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'SkyTracker API is running' });
});

app.use(errorHandler);

const start = async () => {
  if (config.nodeEnv === 'production' && (!process.env.JWT_SECRET?.trim() || !process.env.MONGODB_URI?.trim())) {
    throw new Error('Set JWT_SECRET and MONGODB_URI before starting in production');
  }
  await connectDB();
  await initTransporter();
  startPriceChecker();
  server.listen(config.port, () => {
    console.log(`Server running in ${config.nodeEnv} mode on port ${config.port}`);
  });
};

start().catch((error) => {
  console.error(`SkyTracker could not start: ${error.message}`);
  process.exit(1);
});
