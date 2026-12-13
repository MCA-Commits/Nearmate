import path from 'node:path';
import { createRequire } from 'node:module';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import mongoose from 'mongoose';
import { getEnv } from './config/env.js';
import { getDatabaseStatus } from './config/database.js';
import ApiResponse from './utils/ApiResponse.js';
import authMiddleware from './middleware/authMiddleware.js';
import notFoundMiddleware from './middleware/notFoundMiddleware.js';
import errorMiddleware from './middleware/errorMiddleware.js';
import authRoutes from './modules/auth/auth.routes.js';
import customerRoutes from './modules/customer/customer.routes.js';
import discoveryRoutes from './modules/discovery/discovery.routes.js';
import adminRoutes from './modules/admin/admin.routes.js';
import bookingRoutes from './modules/booking/routes/bookingRoutes.js';
import messageRoutes from './modules/booking/routes/messageRoutes.js';
import notificationRoutes from './modules/booking/routes/notificationRoutes.js';
import reviewRoutes from './modules/booking/routes/reviewRoutes.js';

const require = createRequire(import.meta.url);
const { createProviderModule } = require('./modules/provider/index.js');

const app = express();

// Trust first reverse proxy (Render / Vercel / Nginx) so rate limiting reads client IP safely
app.set('trust proxy', 1);

// Security headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// Restricted CORS for configured frontend origin(s) (also allows localhost dev ports in development)
app.use(
  cors({
    origin(origin, callback) {
      const { CLIENT_URL, NODE_ENV } = getEnv();
      const allowedOrigins = String(CLIENT_URL || '')
        .split(',')
        .map((item) => item.trim().replace(/\/+$/, ''))
        .filter(Boolean);
      const normalizedOrigin = origin ? origin.replace(/\/+$/, '') : '';
      const isLocalDevOrigin =
        NODE_ENV !== 'production' &&
        origin &&
        /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);
      if (!origin || allowedOrigins.includes(normalizedOrigin) || isLocalDevOrigin) {
        return callback(null, true);
      }
      const corsError = new Error('Origin not allowed by CORS policy.');
      corsError.statusCode = 403;
      return callback(corsError);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'x-dev-user-id',
      'x-dev-user-role',
      'x-dev-user-name',
      'x-dev-user-phone',
    ],
  })
);

// Body parsers
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// Serve locally uploaded booking problem images when Cloudinary is not configured
app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

// API rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) =>
    ApiResponse.error(res, 429, 'Too many requests. Please try again later.', null),
});

app.use('/api/v1', apiLimiter);

// Versioned Health Check API
app.get('/api/v1/health', (_req, res) => {
  const dbStatus = getDatabaseStatus();
  const isDbConnected = dbStatus === 'connected';

  if (!isDbConnected) {
    return ApiResponse.error(
      res,
      503,
      'NearMate API is running, but database is unavailable',
      {
        api: 'healthy',
        database: 'unavailable',
      }
    );
  }

  return ApiResponse.success(res, 200, 'NearMate API is running', {
    api: 'healthy',
    database: 'connected',
  });
});

// Module 4 Health Check API
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    service: 'NearMate API (Modules 1-4)',
    database: getDatabaseStatus(),
    timestamp: new Date().toISOString(),
  });
});

// Module 1: Authentication & Customer Profile routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/customers', customerRoutes);

// Module 2: Service Provider & Service Management routes
const providerModule = createProviderModule({
  express,
  mongoose,
  authMiddleware,
  allowedRoles: ['provider'],
});
app.use('/api/v1/providers', providerModule.router);

// Module 3: Location-Based Service Discovery routes
app.use('/api/v1/discovery', discoveryRoutes);

// Module 4: Booking & Communication Management routes
app.use('/api/bookings', bookingRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reviews', reviewRoutes);

// Module 5: Admin Dashboard & Platform Management routes
app.use('/api/v1/admin', adminRoutes);

// Undefined route & centralized error handling
app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
