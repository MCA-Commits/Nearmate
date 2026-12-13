import { isDbConnected } from '../config/db.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * Wraps a devMemoryStore handler so it only runs when MongoDB is disconnected.
 * As soon as MongoDB Atlas connects, requests fall through to Mongoose controllers.
 */
export function withDevFallback(handler) {
  return (req, res, next) => {
    if (isDbConnected()) {
      return next();
    }
    try {
      const result = handler(req);
      return sendSuccess(res, {
        statusCode: result.statusCode || 200,
        message: result.message || 'Success',
        data: result.data,
      });
    } catch (err) {
      return next(err);
    }
  };
}
