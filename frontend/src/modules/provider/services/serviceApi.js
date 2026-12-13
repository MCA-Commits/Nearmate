import { apiRequest } from './apiClient.js';

export async function createService(payload) {
  const response = await apiRequest('/api/providers/services', {
    method: 'POST',
    body: payload,
  });
  return response?.data;
}

export async function listMyServices(filters = {}) {
  const params = new window.URLSearchParams();
  if (filters.category) params.set('category', filters.category);
  if (filters.search) params.set('search', filters.search);
  if (filters.isActive !== undefined && filters.isActive !== '') {
    params.set('isActive', String(filters.isActive));
  }

  const query = params.toString();
  const path = query ? `/api/providers/services?${query}` : '/api/providers/services';
  const response = await apiRequest(path);
  return response?.data || [];
}

export async function getServiceById(serviceId) {
  const response = await apiRequest(`/api/providers/services/${encodeURIComponent(serviceId)}`);
  return response?.data;
}

export async function updateService(serviceId, payload) {
  const response = await apiRequest(`/api/providers/services/${encodeURIComponent(serviceId)}`, {
    method: 'PUT',
    body: payload,
  });
  return response?.data;
}

export async function deleteService(serviceId) {
  const response = await apiRequest(`/api/providers/services/${encodeURIComponent(serviceId)}`, {
    method: 'DELETE',
  });
  return response?.data;
}

export async function toggleServiceStatus(serviceId, isActive) {
  const response = await apiRequest(
    `/api/providers/services/${encodeURIComponent(serviceId)}/status`,
    {
      method: 'PATCH',
      body: { isActive: Boolean(isActive) },
    }
  );
  return response?.data;
}
