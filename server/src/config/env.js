require('dotenv').config();

const required = ['MONGODB_URI', 'JWT_SECRET'];
for (const key of required) {
  if (!process.env[key]) {
    // Fail fast with a clear message instead of a confusing runtime error later.
    throw new Error(`Missing required environment variable: ${key}. Copy .env.example to .env and fill it in.`);
  }
}

const isProd = process.env.NODE_ENV === 'production';

if (isProd && process.env.JWT_SECRET === 'change-me-to-a-long-random-string') {
  throw new Error('Set a real JWT_SECRET before running in production.');
}

module.exports = {
  isProd,
  port: Number(process.env.PORT) || 5000,
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:3000').split(',').map((s) => s.trim()),
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '30d',
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  otpTtlMinutes: Number(process.env.OTP_TTL_MINUTES) || 5,
  ai: {
    url: process.env.AI_API_URL || '',
    key: process.env.AI_API_KEY || '',
    model: process.env.AI_MODEL || '',
  },
  freeDailyDoubts: Number(process.env.FREE_DAILY_DOUBTS) || 15,
  proPriceInr: Number(process.env.PRO_PRICE_INR) || 999,
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || '',
  },
  paymentsMock: !isProd && process.env.PAYMENTS_MOCK !== 'false',
};
