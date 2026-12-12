import { apiRequest } from './apiClient.js';

export async function getMyAvailability() {
  const response = await apiRequest('/api/providers/availability');
  return response?.data;
}

export async function updateAvailability(payload) {
  const response = await apiRequest('/api/providers/availability', {
    method: 'PUT',
    body: payload,
  });
  return response?.data;
}

export async function updateWeeklySchedule(payload) {
  const response = await apiRequest('/api/providers/availability/schedule', {
    method: 'PUT',
    body: payload,
  });
  return response?.data;
}

export async function updateTemporaryUnavailability(payload) {
  const response = await apiRequest('/api/providers/availability/temporary', {
    method: 'PUT',
    body: payload,
  });
  return response?.data;
}
