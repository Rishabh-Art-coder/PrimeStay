import mongoose from 'mongoose';
import AppError from '../utils/AppError.js';

export function validateBody(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const message = result.error.issues
        .map((issue) => issue.message)
        .filter(Boolean)
        .join('. ');
      return next(new AppError(message || 'Invalid request payload.', 400));
    }
    req.body = result.data;
    next();
  };
}

export function validateObjectId(paramName = 'id') {
  return (req, _res, next) => {
    const value = req.params[paramName];
    if (!value || !mongoose.isValidObjectId(value)) {
      return next(new AppError(`Invalid ${paramName} parameter.`, 400));
    }
    next();
  };
}
