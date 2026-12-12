import { apiRequest } from './apiClient.js';

export async function getVerificationStatus() {
  const response = await apiRequest('/api/providers/verification');
  return response?.data;
}

export async function submitVerification(payload) {
  const response = await apiRequest('/api/providers/verification', {
    method: 'POST',
    body: payload,
  });
  return response?.data;
}

export async function resubmitVerification(payload) {
  const response = await apiRequest('/api/providers/verification/resubmit', {
    method: 'POST',
    body: payload,
  });
  return response?.data;
}
