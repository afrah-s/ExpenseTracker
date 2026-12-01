import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import mongoose from 'mongoose';

import { env } from './config/env';
import { globalLimiter } from './middleware/rateLimiter';
import { mongoSanitize } from './middleware/mongoSanitize';
import { errorHandler } from './middleware/errorHandler';
import { AppError } from './utils/appError';

// Routers
import authRoutes from './modules/auth/auth.routes';
import userRoutes from './modules/users/user.routes';
import categoryRoutes from './modules/categories/category.routes';
import expenseRoutes from './modules/expenses/expense.routes';
import budgetRoutes from './modules/budgets/budget.routes';
import analyticsRoutes from './modules/analytics/analytics.routes';
import insightRoutes from './modules/insights/insight.routes';
import reminderRoutes from './modules/reminders/reminder.routes';
import rewardRoutes from './modules/rewards/reward.routes';
import exportRoutes from './modules/export/export.routes';
import contactRoutes from './modules/contact/contact.routes';
import walletRoutes from './modules/wallet/wallet.routes';

const app = express();

// 1. Security Headers & CORS
app.use(helmet());
const allowedOrigins = new Set([
  ...env.CLIENT_URL.split(',').map((o) => o.trim()).filter(Boolean),
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://localhost',
  'https://localhost',
  'capacitor://localhost',
]);
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS blocked origin: ${origin}`));
      }
    },
    credentials: true,
  })
);

// 2. Logging & Parsers
if (env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// 3. NoSQL Injection Prevention
app.use(mongoSanitize);

// 4. Operational Health Check Endpoints (Bypass rate limiters)
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'UP', timestamp: new Date().toISOString() });
});

app.get('/ready', (_req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  if (isDbConnected) {
    res.status(200).json({ status: 'READY', database: 'CONNECTED' });
  } else {
    res.status(503).json({ status: 'NOT_READY', database: 'DISCONNECTED' });
  }
});

// 5. Global Rate Limiter
app.use(globalLimiter);

// 6. API v1 Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/expenses', expenseRoutes);
app.use('/api/v1/budgets', budgetRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/insights', insightRoutes);
app.use('/api/v1/reminders', reminderRoutes);
app.use('/api/v1/rewards', rewardRoutes);
app.use('/api/v1/export', exportRoutes);
app.use('/api/v1/contact', contactRoutes);
app.use('/api/v1/wallet', walletRoutes);

// 7. Catch-all Unhandled Routes
app.all('{*path}', (req, _res, next) => {
  next(new AppError(`Cannot find ${req.method} ${req.originalUrl} on this server`, 404, 'NOT_FOUND'));
});

// 8. Global Error Handler
app.use(errorHandler);

export default app;