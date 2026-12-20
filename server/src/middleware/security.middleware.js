import helmet from 'helmet';
import env from '../config/env.js';
import { sanitizeObject } from '../utils/security.js';

export const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      connectSrc: ["'self'", ...env.ALLOWED_ORIGINS],
      frameAncestors: ["'none'"],
      objectSrc: ["'none'"],
    },
  },
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  hsts: env.isProduction
    ? { maxAge: 31536000, includeSubDomains: true, preload: true }
    : false,
});

/**
 * Express 5-safe NoSQL injection & prototype pollution sanitizer.
 * Note: req.query is a read-only getter in Express 5, so we sanitize req.body
 * and req.params in place and expose cleaned query strings via req.sanitizedQuery.
 */
export function sanitizeRequest(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body);
  }
  if (req.params && typeof req.params === 'object') {
    const cleanedParams = sanitizeObject(req.params);
    for (const key of Object.keys(req.params)) {
      if (!(key in cleanedParams)) {
        delete req.params[key];
      } else {
        req.params[key] = cleanedParams[key];
      }
    }
  }
  req.sanitizedQuery = sanitizeObject(req.query || {});
  next();
}

export function noCacheForAuth(_req, res, next) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
}
