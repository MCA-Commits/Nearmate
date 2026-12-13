import sharedApiClient, { getAccessToken } from '../../../services/apiClient.js';

export class ApiRequestError extends Error {
  constructor(message, { status = 0, errors = null, data = null } = {}) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.errors = errors;
    this.data = data;
  }
}

export function getStoredAuthToken() {
  return getAccessToken();
}

export function getApiBaseUrl() {
  return String(sharedApiClient.defaults.baseURL || '').replace(/\/+$/, '');
}

function normalizeProviderPath(path = '') {
  const cleaned = String(path || '').trim();
  if (cleaned.startsWith('/api/providers')) {
    return cleaned.replace(/^\/api\/providers/, '/providers');
  }
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

/**
 * Delegates Module 2 requests to the shared Axios client and in-memory JWT token.
 */
export async function apiRequest(path, options = {}) {
  const {
    method = 'GET',
    body,
    headers = {},
    token,
    signal,
  } = options;

  const requestHeaders = { ...headers };
  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await sharedApiClient.request({
      url: normalizeProviderPath(path),
      method,
      data: body,
      headers: requestHeaders,
      signal,
    });
    return response.data;
  } catch (err) {
    throw new ApiRequestError(
      err?.message || 'Unable to complete provider request.',
      {
        status: err?.status || 0,
        errors: err?.errors || null,
        data: null,
      }
    );
  }
}

export default {
  apiRequest,
  getStoredAuthToken,
  getApiBaseUrl,
  ApiRequestError,
};
