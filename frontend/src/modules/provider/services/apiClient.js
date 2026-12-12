const TOKEN_STORAGE_KEYS = ['nearmate_token', 'token', 'authToken', 'accessToken'];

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
  try {
    for (const key of TOKEN_STORAGE_KEYS) {
      const value = window.localStorage.getItem(key);
      if (value && value.trim()) {
        return value.trim();
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function getApiBaseUrl() {
  const configured =
    typeof import.meta !== 'undefined' && import.meta.env
      ? import.meta.env.VITE_API_BASE_URL
      : '';
  return configured ? String(configured).replace(/\/+$/, '') : '';
}

export async function apiRequest(path, options = {}) {
  const {
    method = 'GET',
    body,
    headers = {},
    token = getStoredAuthToken(),
    signal,
  } = options;

  const baseUrl = getApiBaseUrl();
  const url = `${baseUrl}${path}`;

  const requestHeaders = {
    Accept: 'application/json',
    ...headers,
  };

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  let payload = body;
  const isFormData = typeof window.FormData !== 'undefined' && body instanceof window.FormData;
  if (body !== undefined && !isFormData && typeof body !== 'string') {
    requestHeaders['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let response;
  try {
    response = await window.fetch(url, {
      method,
      headers: requestHeaders,
      body: payload,
      signal,
    });
  } catch (networkError) {
    throw new ApiRequestError(
      'Unable to reach the NearMate backend server. Check that the API server is running.',
      { status: 0, data: networkError }
    );
  }

  const contentType = response.headers.get('content-type') || '';
  let parsed = null;
  if (contentType.includes('application/json')) {
    try {
      parsed = await response.json();
    } catch {
      parsed = null;
    }
  } else {
    const text = await response.text();
    parsed = text ? { message: text } : null;
  }

  if (!response.ok) {
    const message =
      (parsed && (parsed.message || parsed.error)) ||
      `Request failed with status ${response.status}.`;
    throw new ApiRequestError(message, {
      status: response.status,
      errors: parsed?.errors || null,
      data: parsed,
    });
  }

  return parsed;
}
