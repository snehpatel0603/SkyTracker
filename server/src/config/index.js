const config = {
  port: parseInt(process.env.PORT, 10) || 5001,
  mongoURI: process.env.MONGODB_URI || 'mongodb://localhost:27017/skytracker',
  jwtSecret: process.env.JWT_SECRET || 'skytracker_default_secret_change_me',
  jwtExpire: process.env.JWT_EXPIRE || '7d',
  nodeEnv: process.env.NODE_ENV || 'development',
  clientURL: process.env.CLIENT_URL || 'http://localhost:5173',
  smtpHost: process.env.SMTP_HOST || 'smtp.ethereal.email',
  smtpPort: parseInt(process.env.SMTP_PORT, 10) || 587,
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  emailFrom: process.env.EMAIL_FROM || 'noreply@skytracker.app',
  openWeatherApiKey: process.env.OPENWEATHER_API_KEY || '',
  amadeusClientId: process.env.AMADEUS_CLIENT_ID || '',
  amadeusClientSecret: process.env.AMADEUS_CLIENT_SECRET || '',
};

module.exports = config;
