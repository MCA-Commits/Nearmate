import apiClient from './apiClient.js';

export async function getCatalog() {
  const { data } = await apiClient.get('/bookings/catalog');
  return data.data;
}

export async function createBooking(payload) {
  const isFormData = typeof window.FormData !== 'undefined' && payload instanceof window.FormData;
  const { data } = await apiClient.post('/bookings', payload, {
    headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
  });
  return data;
}

export async function getMyBookings(params = {}) {
  const { data } = await apiClient.get('/bookings/my-bookings', { params });
  return data.data;
}

export async function getProviderBookings(params = {}) {
  const { data } = await apiClient.get('/bookings/provider', { params });
  return data.data;
}

export async function getBookingById(id) {
  const { data } = await apiClient.get(`/bookings/${encodeURIComponent(id)}`);
  return data.data;
}

export async function acceptBooking(id, payload = {}) {
  const { data } = await apiClient.patch(`/bookings/${encodeURIComponent(id)}/accept`, payload);
  return data;
}

export async function rejectBooking(id, rejectionReason) {
  const { data } = await apiClient.patch(`/bookings/${encodeURIComponent(id)}/reject`, {
    rejectionReason,
  });
  return data;
}

export async function cancelBooking(id, cancellationReason) {
  const { data } = await apiClient.patch(`/bookings/${encodeURIComponent(id)}/cancel`, {
    cancellationReason,
  });
  return data;
}

export async function rescheduleBooking(id, payload) {
  const { data } = await apiClient.patch(`/bookings/${encodeURIComponent(id)}/reschedule`, payload);
  return data;
}

export async function updateBookingStatus(id, payload) {
  const { data } = await apiClient.patch(`/bookings/${encodeURIComponent(id)}/status`, payload);
  return data;
}
