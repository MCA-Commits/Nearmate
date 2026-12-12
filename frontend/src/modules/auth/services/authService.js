/**
 * NearMate Authentication Service (Module 1)
 *
 * Frontend-only placeholder service structured for future Axios integration.
 * No backend endpoints are configured yet; all methods fail explicitly with
 * API_NOT_CONFIGURED rather than simulating authentication or persisting credentials.
 */

let apiClient = null;

/**
 * Allows the root application or API layer to inject a configured Axios instance
 * once backend endpoints are available.
 *
 * @param {object} client - Configured HTTP client (e.g., Axios instance)
 */
export function setAuthApiClient(client) {
  apiClient = client;
}

/**
 * Returns the currently configured HTTP client, if any.
 */
export function getAuthApiClient() {
  return apiClient;
}

/**
 * Creates a standardized error indicating backend integration is pending.
 *
 * @param {string} actionLabel - Human-readable action name
 * @returns {Error}
 */
function createApiNotConfiguredError(actionLabel) {
  const error = new Error(
    `Backend API is not connected yet. "${actionLabel}" will be enabled once the NearMate authentication server is integrated.`
  );
  error.code = 'API_NOT_CONFIGURED';
  error.isBackendPending = true;
  return error;
}

/**
 * Register a new customer account.
 *
 * @param {{ fullName: string, email: string, mobile: string, password: string }} _payload
 */
export async function register(_payload) {
  if (!apiClient) {
    throw createApiNotConfiguredError('Customer Registration');
  }
  throw createApiNotConfiguredError('Customer Registration');
}

/**
 * Authenticate an existing user.
 *
 * @param {{ email: string, password: string, rememberMe?: boolean }} _payload
 */
export async function login(_payload) {
  if (!apiClient) {
    throw createApiNotConfiguredError('Sign In');
  }
  throw createApiNotConfiguredError('Sign In');
}

/**
 * Log out the current user session.
 */
export async function logout() {
  if (!apiClient) {
    throw createApiNotConfiguredError('Sign Out');
  }
  throw createApiNotConfiguredError('Sign Out');
}

/**
 * Request a password reset link for the given email address.
 *
 * @param {{ email: string }} _payload
 */
export async function forgotPassword(_payload) {
  if (!apiClient) {
    throw createApiNotConfiguredError('Password Reset Request');
  }
  throw createApiNotConfiguredError('Password Reset Request');
}

/**
 * Complete password reset using a reset token and new password.
 *
 * @param {{ token: string, password: string }} _payload
 */
export async function resetPassword(_payload) {
  if (!apiClient) {
    throw createApiNotConfiguredError('Reset Password');
  }
  throw createApiNotConfiguredError('Reset Password');
}

const authService = {
  setAuthApiClient,
  getAuthApiClient,
  register,
  login,
  logout,
  forgotPassword,
  resetPassword,
};

export default authService;
