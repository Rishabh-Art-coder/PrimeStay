import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import env from './config/env.js';
import { corsOptions } from './config/cors.js';
import { securityHeaders, sanitizeRequest } from './middleware/security.middleware.js';
import { globalLimiter } from './middleware/rateLimiter.middleware.js';
import { errorHandler, notFound } from './middleware/error.middleware.js';
import apiRouter from './routes/index.js';

const app = express();

app.disable('x-powered-by');
if (env.TRUST_PROXY) {
  app.set('trust proxy', 1);
}

// Security headers & CORS
app.use(securityHeaders);
app.use(cors(corsOptions));

// Request logging (concise in production)
app.use(morgan(env.isProduction ? 'combined' : 'dev'));

// Global rate limiting for API routes
app.use('/api', globalLimiter);

// Safe body & cookie parsing (strict size limits prevent DoS)
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));
app.use(cookieParser());

// Express 5-safe NoSQL injection & prototype pollution sanitization
app.use(sanitizeRequest);

// API Routes
app.use('/api', apiRouter);

// 404 & Centralized error handling
app.use(notFound);
app.use(errorHandler);

export default app;
