import apiClient from './apiClient.js';

export async function getNotifications() {
  const { data } = await apiClient.get('/notifications');
  return data.data;
}

export async function markNotificationRead(id) {
  const { data } = await apiClient.patch(`/notifications/${encodeURIComponent(id)}/read`);
  return data.data;
}

export async function markAllNotificationsRead() {
  const { data } = await apiClient.patch('/notifications/read-all');
  return data.data;
}
