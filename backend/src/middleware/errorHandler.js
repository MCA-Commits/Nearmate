import multer from 'multer';
import { sendError } from '../modules/booking/utils/bookingResponse.js';

export function notFoundHandler(req, res) {
  return sendError(res, {
    statusCode: 404,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return sendError(res, {
        statusCode: 400,
        message: 'Uploaded image exceeds the 5 MB file size limit.',
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return sendError(res, {
        statusCode: 400,
        message: 'Maximum of 5 problem photographs allowed per booking.',
      });
    }
    return sendError(res, { statusCode: 400, message: err.message });
  }

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return sendError(res, {
      statusCode: 400,
      message: 'Validation failed.',
      errors,
    });
  }

  if (err.name === 'CastError') {
    return sendError(res, {
      statusCode: 400,
      message: `Invalid ${err.path}: ${err.value}`,
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return sendError(res, {
      statusCode: 409,
      message: `Duplicate value for ${field}.`,
    });
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  if (statusCode === 503) {
    console.warn(`[Service Unavailable] ${message}`);
  } else if (statusCode >= 500) {
    console.error('[Error]', err);
  }

  return sendError(res, {
    statusCode,
    message,
    errors: err.errors || null,
  });
}
