import apiClient from './apiClient.js';

export async function getConversations() {
  const { data } = await apiClient.get('/messages/conversations');
  return data.data;
}

export async function getMessagesByBooking(bookingId) {
  const { data } = await apiClient.get(`/messages/${encodeURIComponent(bookingId)}`);
  return data.data;
}

export async function sendMessage({ bookingId, message }) {
  const { data } = await apiClient.post('/messages', { bookingId, message });
  return data.data;
}

export async function markMessageAsRead(id) {
  const { data } = await apiClient.patch(`/messages/${encodeURIComponent(id)}/read`);
  return data.data;
}
