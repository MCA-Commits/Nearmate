import { getEnv } from '../config/env.js';

/**
 * Centralized Express error handling middleware.
 * Returns a consistent { success: false, message, errors } payload
 * without exposing stack traces in production or leaking credentials.
 */
function errorMiddleware(err, _req, res, _next) {
  const { NODE_ENV } = getEnv();

  let statusCode = err?.statusCode || err?.status || 500;
  let message = err?.message || 'Internal server error.';
  const errors = Array.isArray(err?.errors) ? err.errors : [];

  // Malformed JSON body parser error
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Invalid JSON payload.';
  } else if (err?.name === 'ValidationError') {
    // Mongoose schema validation error
    statusCode = 400;
    const details = Object.values(err.errors || {})
      .map((item) => item.message)
      .filter(Boolean);
    message = details.length > 0 ? details.join('; ') : 'Validation error.';
  } else if (err?.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource identifier format.';
  } else if (err?.code === 11000) {
    statusCode = 409;
    const duplicateFields = Object.keys(err.keyPattern || err.keyValue || {});
    if (duplicateFields.includes('email')) {
      message = 'An account with this email already exists.';
    } else if (duplicateFields.includes('mobile')) {
      message = 'An account with this mobile number already exists.';
    } else {
      message = 'Duplicate value violates a unique constraint.';
    }
  } else if (
    err?.name === 'JsonWebTokenError' ||
    err?.name === 'TokenExpiredError'
  ) {
    statusCode = 401;
    message = err.name === 'TokenExpiredError'
      ? 'Token has expired.'
      : 'Invalid authentication token.';
  } else if (
    err?.name === 'MongooseServerSelectionError' ||
    err?.name === 'MongoNetworkError'
  ) {
    statusCode = 503;
    message = 'Database service is currently unavailable.';
  } else if (statusCode === 500) {
    message = 'Internal server error.';
  }

  if (NODE_ENV !== 'test') {
    console.error(`[error] ${statusCode} - ${err?.name || 'Error'}: ${message}`);
  }

  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
}

export default errorMiddleware;
