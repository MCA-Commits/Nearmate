import mongoose from 'mongoose';
import { sendSuccess } from '../modules/booking/utils/bookingResponse.js';

/**
 * Wraps a devMemoryStore handler so it only runs when MongoDB is disconnected.
 * As soon as MongoDB Atlas connects, requests fall through to Mongoose controllers.
 */
export function withDevFallback(handler) {
  return (req, res, next) => {
    if (mongoose.connection.readyState === 1) {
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
