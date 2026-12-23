import 'dotenv/config';

const e = process.env;

export const env = {
  nodeEnv: e.NODE_ENV || 'development',
  isProd: e.NODE_ENV === 'production',
  port: Number(e.PORT) || 5000,
  mongoUri: e.MONGODB_URI || 'mongodb://127.0.0.1:27017/ledger_billflow',
  clientUrl: (e.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, ''),
  jwtSecret: e.JWT_SECRET || '',
  jwtExpiresIn: e.JWT_EXPIRES_IN || '7d',
  allowRegistration: e.ALLOW_REGISTRATION !== 'false',
  smtp: {
    host: e.SMTP_HOST, port: Number(e.SMTP_PORT) || 587,
    user: e.SMTP_USER, password: e.SMTP_PASSWORD, from: e.SMTP_FROM,
  },
  stripe: {
    secretKey: e.STRIPE_SECRET_KEY,
    publishableKey: e.STRIPE_PUBLISHABLE_KEY,
    webhookSecret: e.STRIPE_WEBHOOK_SECRET,
  },
  local: {
    apiUrl: e.LOCAL_PAYMENT_GATEWAY_API_URL,
    apiKey: e.LOCAL_PAYMENT_GATEWAY_API_KEY,
    secret: e.LOCAL_PAYMENT_GATEWAY_SECRET,
  },
  enableJobs: e.ENABLE_JOBS !== 'false',
  cronTimezone: e.CRON_TIMEZONE || 'UTC',
  serveClient: e.SERVE_CLIENT === 'true',
  trustProxy: Number(e.TRUST_PROXY) || 0,
};

export function assertEnv() {
  if (env.jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be set and at least 32 characters long (see .env.example).');
  }
}
