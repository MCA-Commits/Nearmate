import { isDbConnected } from '../config/db.js';
import { AppError } from '../modules/booking/utils/bookingResponse.js';

/**
 * Fails fast with 503 if MongoDB is not connected, avoiding 10s Mongoose buffering timeouts.
 */
export function requireDatabase(_req, _res, next) {
  if (!isDbConnected()) {
    return next(
      new AppError(
        'Database is not connected. Please set a valid MONGODB_URI in backend/.env and restart the backend.',
        503
      )
    );
  }
  return next();
}
