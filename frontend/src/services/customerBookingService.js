import apiClient from './apiClient.js';

/**
 * Customer Booking History & Cancellation API service.
 * Uses the centralized Axios apiClient and in-memory JWT access token.
 */
export async function listBookings() {
  const response = await apiClient.get('/customers/me/bookings');
  return {
    ...response.data,
    bookings: response.data?.data?.bookings || [],
  };
}

export async function getBooking(bookingId) {
  const response = await apiClient.get(`/customers/me/bookings/${bookingId}`);
  return {
    ...response.data,
    booking: response.data?.data?.booking || null,
  };
}

export async function cancelBooking(bookingId, reason = '') {
  const response = await apiClient.patch(
    `/customers/me/bookings/${bookingId}/cancel`,
    { reason }
  );
  return {
    ...response.data,
    booking: response.data?.data?.booking || null,
  };
}

const customerBookingService = {
  listBookings,
  getBooking,
  cancelBooking,
};

export default customerBookingService;
