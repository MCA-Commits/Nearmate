import axios from 'axios';

export const API_ORIGIN = import.meta.env.VITE_API_ORIGIN || 'http://localhost:5000';
export const API_BASE_URL = import.meta.env.VITE_API_URL || `${API_ORIGIN}/api`;

const DEV_USER_STORAGE_KEY = 'nearmate_m4_dev_user';

export const DEFAULT_DEV_USERS = {
  customer: {
    id: 'cust-001',
    role: 'customer',
    name: 'Ananya Krishnan',
    email: 'ananya@nearmate.app',
    phone: '+919876501234',
  },
  provider: {
    id: 'prov-101',
    role: 'provider',
    name: 'Karthik Rajan (Sri Murugan Auto)',
    email: 'karthik@nearmate.app',
    phone: '+919876543210',
  },
};

export function getActiveUser() {
  try {
    const rawUser = window.localStorage.getItem('nearmate_user');
    if (rawUser) {
      const parsed = JSON.parse(rawUser);
      if (parsed?.id || parsed?._id) {
        return {
          id: String(parsed.id || parsed._id),
          role: (parsed.role || 'customer').toLowerCase(),
          name: parsed.name || parsed.fullName || 'NearMate User',
          email: parsed.email || '',
          phone: parsed.phone || '',
        };
      }
    }
    const devRaw = window.localStorage.getItem(DEV_USER_STORAGE_KEY);
    if (devRaw) {
      return JSON.parse(devRaw);
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_DEV_USERS.customer;
}

export function setDevUserRole(role) {
  const user = DEFAULT_DEV_USERS[role] || DEFAULT_DEV_USERS.customer;
  try {
    window.localStorage.setItem(DEV_USER_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // ignore storage errors
  }
  return user;
}

export function getAuthToken() {
  try {
    return (
      window.localStorage.getItem('nearmate_token') ||
      window.localStorage.getItem('token') ||
      ''
    );
  } catch {
    return '';
  }
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

apiClient.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    const activeUser = getActiveUser();
    config.headers['x-dev-user-id'] = activeUser.id;
    config.headers['x-dev-user-role'] = activeUser.role;
    config.headers['x-dev-user-name'] = activeUser.name;
    config.headers['x-dev-user-phone'] = activeUser.phone || '';
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      'An unexpected network error occurred.';
    const enhanced = new Error(message);
    enhanced.status = error?.response?.status || 500;
    enhanced.errors = error?.response?.data?.errors || null;
    return Promise.reject(enhanced);
  }
);

export function resolveImageUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  return `${API_ORIGIN}${url.startsWith('/') ? url : `/${url}`}`;
}

export default apiClient;
