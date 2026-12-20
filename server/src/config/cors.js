import env from './env.js';
import AppError from '../utils/AppError.js';

export const corsOptions = {
  origin(origin, callback) {
    // Allow non-browser clients (curl, server-to-server, Vite proxy same-origin requests without Origin header)
    if (!origin) return callback(null, true);

    const normalizedOrigin = origin.replace(/\/+$/, '');
    if (env.ALLOWED_ORIGINS.includes(normalizedOrigin)) {
      return callback(null, true);
    }

    return callback(new AppError('Origin is not allowed by CORS policy.', 403));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 600,
};
