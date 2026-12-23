import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { fileURLToPath } from 'node:url';
import { env } from './config/environment.js';
import { corsOptions } from './config/cors.js';
import { apiLimiter } from './middleware/rateLimit.middleware.js';
import { requireAjax } from './middleware/auth.middleware.js';
import { errorHandler } from './middleware/error.middleware.js';
import { notFound } from './middleware/notFound.middleware.js';
import webhooks from './routes/webhook.routes.js';
import auth from './routes/auth.routes.js';
import business from './routes/business.routes.js';
import customers from './routes/customer.routes.js';
import plans from './routes/plan.routes.js';
import subscriptions from './routes/subscription.routes.js';
import invoices from './routes/invoice.routes.js';
import payments from './routes/payment.routes.js';
import dunning from './routes/dunning.routes.js';
import dashboard from './routes/dashboard.routes.js';
import analytics from './routes/analytics.routes.js';
import notifications from './routes/notification.routes.js';
import settings from './routes/settings.routes.js';
import portal from './routes/portal.routes.js';

const app = express();
app.set('trust proxy', env.trustProxy);
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      scriptSrc: ["'self'", 'https://js.stripe.com'],
      frameSrc: ['https://js.stripe.com', 'https://hooks.stripe.com'],
      connectSrc: ["'self'", 'https://api.stripe.com'],
    },
  },
}));
app.use(cors(corsOptions));
app.use('/api/webhooks', webhooks);
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

app.get('/api/health', (req, res) => res.json({ success: true }));
app.use('/api', apiLimiter, requireAjax);

const routes = { auth, business, customers, plans, subscriptions, invoices, payments, dunning, dashboard, analytics, notifications, settings, portal };
Object.entries(routes).forEach(([path, router]) => app.use(`/api/${path}`, router));
app.use('/api', notFound);

if (env.serveClient) {
  const dist = fileURLToPath(new URL('../client/dist', import.meta.url));
  app.use(express.static(dist));
  app.get('*', (req, res) => res.sendFile(`${dist}/index.html`));
}

app.use(errorHandler);

export default app;
