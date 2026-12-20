import { rateLimit } from 'express-rate-limit';
import env from '../config/env.js';

export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.isProduction ? 200 : 1000,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Too many requests from this IP. Please try again in 15 minutes.',
  },
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.isProduction ? 10 : 50,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Too many failed authentication attempts. Please try again later.',
  },
});

export const writeLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: env.isProduction ? 30 : 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Too many submissions. Please slow down and try again shortly.',
  },
});
