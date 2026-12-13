import Booking from '../../models/Booking.js';
import { CANCELLABLE_BOOKING_STATUSES } from './booking.constants.js';

function createHttpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

/**
 * Lists all bookings belonging to the authenticated customer, newest first.
 */
export async function listCustomerBookings(customerId) {
  const bookings = await Booking.find({ customer: customerId }).sort({
    bookingDate: -1,
    createdAt: -1,
  });
  return bookings.map((booking) => booking.toSafeObject());
}

/**
 * Retrieves a single booking owned by the authenticated customer.
 */
export async function getCustomerBookingById(customerId, bookingId) {
  const booking = await Booking.findOne({
    _id: bookingId,
    customer: customerId,
  });
  if (!booking) {
    throw createHttpError(404, 'Booking not found.');
  }
  return booking.toSafeObject();
}

/**
 * Cancels an eligible booking owned by the authenticated customer.
 */
export async function cancelCustomerBooking(customerId, bookingId, reason = '') {
  const booking = await Booking.findOne({
    _id: bookingId,
    customer: customerId,
  });
  if (!booking) {
    throw createHttpError(404, 'Booking not found.');
  }

  if (!CANCELLABLE_BOOKING_STATUSES.includes(booking.status)) {
    throw createHttpError(
      400,
      `Bookings with status "${booking.status}" cannot be cancelled.`
    );
  }

  booking.status = 'Cancelled';
  booking.cancellationReason = reason ? String(reason).trim() : '';
  booking.cancelledAt = new Date();
  await booking.save();

  return booking.toSafeObject();
}

export default {
  listCustomerBookings,
  getCustomerBookingById,
  cancelCustomerBooking,
};
