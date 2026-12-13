import ApiResponse from '../../utils/ApiResponse.js';
import asyncHandler from '../../utils/asyncHandler.js';
import bookingService from './booking.service.js';

export const getBookings = asyncHandler(async (req, res) => {
  const bookings = await bookingService.listCustomerBookings(req.user.id);
  return ApiResponse.success(res, 200, 'Bookings retrieved successfully.', {
    bookings,
  });
});

export const getBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.getCustomerBookingById(
    req.user.id,
    req.params.bookingId
  );
  return ApiResponse.success(res, 200, 'Booking retrieved successfully.', {
    booking,
  });
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.cancelCustomerBooking(
    req.user.id,
    req.params.bookingId,
    req.body?.reason
  );
  return ApiResponse.success(res, 200, 'Booking cancelled successfully.', {
    booking,
  });
});
