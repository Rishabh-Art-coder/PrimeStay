import env from './env.js';
import AppError from '../utils/AppError.js';

// Allow exact configured origins plus HTTPS Vercel preview/production URLs for this PrimeStay app only
const PRIMESTAY_VERCEL_ORIGIN = /^https:\/\/prime-stay(?:-[a-z0-9-]+)?\.vercel\.app$/i;

export const corsOptions = {
  origin(origin, callback) {
    // Allow non-browser clients (curl, server-to-server, same-origin proxy requests without Origin header)
    if (!origin) return callback(null, true);

    const normalizedOrigin = origin.replace(/\/+$/, '');
    if (
      env.ALLOWED_ORIGINS.includes(normalizedOrigin) ||
      PRIMESTAY_VERCEL_ORIGIN.test(normalizedOrigin)
    ) {
      return callback(null, true);
    }

    return callback(new AppError('Origin is not allowed by CORS policy.', 403));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 600,
};
