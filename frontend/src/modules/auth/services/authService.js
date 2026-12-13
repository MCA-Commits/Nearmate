import apiClient from '../../../services/apiClient.js';

/**
 * Register a new customer account.
 *
 * @param {{ firstName: string, lastName: string, email: string, mobile: string, password: string, confirmPassword: string }} payload
 */
export async function register(payload) {
  const response = await apiClient.post('/auth/register', payload);
  return response.data;
}

/**
 * Register a new service provider account and linked provider profile.
 */
export async function registerProvider(payload) {
  const response = await apiClient.post('/auth/register-provider', payload);
  return response.data;
}

/**
 * Authenticate an existing customer using email or mobile identifier.
 *
 * @param {{ identifier: string, password: string }} payload
 */
export async function login(payload) {
  const response = await apiClient.post('/auth/login', payload);
  return response.data;
}

/**
 * Retrieve the currently authenticated user's safe profile via /auth/me.
 */
export async function getMe() {
  const response = await apiClient.get('/auth/me');
  return response.data;
}

/**
 * Log out the current user session (clears refreshTokenHash in MongoDB).
 */
export async function logout() {
  const response = await apiClient.post('/auth/logout');
  return response.data;
}

/**
 * Request a password reset email for the given registered email address.
 *
 * @param {{ email: string }} payload
 */
export async function forgotPassword(payload) {
  const response = await apiClient.post('/auth/forgot-password', payload);
  return response.data;
}

/**
 * Reset password using the single-use reset token from the URL query parameter.
 *
 * @param {{ token: string, newPassword: string, confirmPassword: string }} payload
 */
export async function resetPassword(payload) {
  const response = await apiClient.post('/auth/reset-password', payload);
  return response.data;
}

/**
 * Change password for the currently authenticated user.
 *
 * @param {{ currentPassword: string, newPassword: string, confirmPassword: string }} payload
 */
export async function changePassword(payload) {
  const response = await apiClient.post('/auth/change-password', payload);
  return response.data;
}

const authService = {
  register,
  registerProvider,
  login,
  getMe,
  logout,
  forgotPassword,
  resetPassword,
  changePassword,
};

export default authService;
