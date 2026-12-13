import apiClient from '../../../services/apiClient.js';

function cleanParams(params = {}) {
  const cleaned = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      cleaned[key] = value;
    }
  });
  return cleaned;
}

export async function getDiscoveryCategories() {
  const response = await apiClient.get('/discovery/categories');
  return response.data?.data?.categories || [];
}

export async function discoverProviders(params = {}) {
  const response = await apiClient.get('/discovery/providers', {
    params: cleanParams(params),
  });
  return response.data?.data || { providers: [], total: 0, page: 1, limit: 20 };
}

export async function discoverServices(params = {}) {
  const response = await apiClient.get('/discovery/services', {
    params: cleanParams(params),
  });
  return response.data?.data || { services: [], total: 0, page: 1, limit: 20 };
}

export async function getProviderDetails(providerId, coords = null) {
  const params = coords
    ? cleanParams({ lat: coords.lat, lng: coords.lng })
    : undefined;
  const response = await apiClient.get(
    `/discovery/providers/${encodeURIComponent(providerId)}`,
    { params }
  );
  return response.data?.data?.provider || null;
}

const discoveryApi = {
  getDiscoveryCategories,
  discoverProviders,
  discoverServices,
  getProviderDetails,
};

export default discoveryApi;
