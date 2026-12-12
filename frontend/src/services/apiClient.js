/* global FormData */
import axios from 'axios';

const DEFAULT_API_BASE_URL = 'http://localhost:5000/api/v1';

const apiBaseUrl =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) ||
  DEFAULT_API_BASE_URL;

let inMemoryAccessToken = null;
let onUnauthorizedCallback = null;

/**
 * Sets or clears the in-memory JWT access token used for Authorization headers.
 */
export function setAccessToken(token) {
  inMemoryAccessToken = token || null;
}

/**
 * Returns the current in-memory JWT access token.
 */
export function getAccessToken() {
  return inMemoryAccessToken;
}

/**
 * Registers a callback invoked when a protected request receives HTTP 401.
 */
export function setUnauthorizedHandler(handler) {
  onUnauthorizedCallback = typeof handler === 'function' ? handler : null;
}

function getDefaultMessageForStatus(status) {
  switch (status) {
    case 400:
      return 'Please check your input and try again.';
    case 401:
      return 'Authentication failed. Please sign in again.';
    case 403:
      return 'You do not have permission to perform this action.';
    case 404:
      return 'The requested resource was not found.';
    case 409:
      return 'An account with these details already exists.';
    case 429:
      return 'Too many requests. Please wait a moment and try again.';
    case 503:
      return 'This service is temporarily unavailable or not configured.';
    default:
      return 'Something went wrong on the server. Please try again later.';
  }
}

const apiClient = axios.create({
  baseURL: apiBaseUrl,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    if (typeof FormData !== 'undefined' && config.data instanceof FormData && config.headers) {
      delete config.headers['Content-Type'];
    }
    if (inMemoryAccessToken) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${inMemoryAccessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      const networkError = new Error(
        'Unable to reach the NearMate server. Please check your network connection and ensure the backend is running.'
      );
      networkError.status = 0;
      networkError.isNetworkError = true;
      networkError.errors = [];
      return Promise.reject(networkError);
    }

    const { status, data } = error.response;
    const message =
      (typeof data?.message === 'string' && data.message.trim()) ||
      getDefaultMessageForStatus(status);

    // Clear auth state if an authenticated request fails with 401
    const hadAuthHeader = Boolean(error.config?.headers?.Authorization);
    if (status === 401 && hadAuthHeader && onUnauthorizedCallback) {
      onUnauthorizedCallback();
    }

    const normalizedError = new Error(message);
    normalizedError.status = status;
    normalizedError.errors = Array.isArray(data?.errors) ? data.errors : [];
    normalizedError.isNetworkError = false;
    return Promise.reject(normalizedError);
  }
);

export default apiClient;
