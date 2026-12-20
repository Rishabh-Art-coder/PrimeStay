import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import {
  extractTokenFromRequest,
  verifyAccessToken,
  clearAuthCookie,
} from '../services/token.service.js';

export async function protect(req, res, next) {
  try {
    const token = extractTokenFromRequest(req);
    if (!token) {
      return next(new AppError('Please sign in to continue.', 401));
    }

    const decoded = verifyAccessToken(token);
    const userId = decoded.sub || decoded.id;
    if (!userId) {
      return next(new AppError('Invalid session token.', 401));
    }

    const user = await User.findById(userId).select('+tokenVersion +passwordChangedAt');
    if (!user) {
      clearAuthCookie(res);
      return next(new AppError('Account no longer exists.', 401));
    }

    if (user.isActive === false) {
      clearAuthCookie(res);
      return next(new AppError('This account has been deactivated. Contact support.', 403));
    }

    if ((decoded.tv ?? 0) !== (user.tokenVersion ?? 0)) {
      clearAuthCookie(res);
      return next(new AppError('Session invalidated. Please sign in again.', 401));
    }

    if (user.changedPasswordAfter(decoded.iat)) {
      clearAuthCookie(res);
      return next(new AppError('Password was recently changed. Please sign in again.', 401));
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
      clearAuthCookie(res);
      return next(new AppError('Session expired or invalid. Please sign in again.', 401));
    }
    next(err);
  }
}

export function authorizeRoles(...roles) {
  return (req, _res, next) => {
    const currentRole = req.user?.role || (req.user?.isHost ? 'host' : 'user');
    if (!req.user || !roles.includes(currentRole)) {
      return next(new AppError('You do not have permission to access this resource.', 403));
    }
    next();
  };
}

export async function optionalAuth(req, _res, next) {
  try {
    const token = extractTokenFromRequest(req);
    if (!token) return next();

    const decoded = verifyAccessToken(token);
    const userId = decoded.sub || decoded.id;
    if (!userId) return next();

    const user = await User.findById(userId).select('+tokenVersion +passwordChangedAt');
    if (
      user &&
      user.isActive !== false &&
      (decoded.tv ?? 0) === (user.tokenVersion ?? 0) &&
      !user.changedPasswordAfter(decoded.iat)
    ) {
      req.user = user;
    }
  } catch {
    req.user = null;
  }
  next();
}
