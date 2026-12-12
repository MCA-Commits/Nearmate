import { getAuthApiClient } from '../../services/authService.js';

/**
 * Sample customer profile data used strictly for frontend preview mode
 * until the NearMate backend API and JWT authentication are connected.
 */
export const SAMPLE_CUSTOMER_PROFILE = {
  fullName: 'Arjun Kumar',
  email: 'arjun.kumar@example.com',
  mobile: '9876543210',
  alternateMobile: '',
  role: 'Customer',
  createdAt: '2026-11-15',
  photoUrl: '',
};

let inMemoryPreviewProfile = { ...SAMPLE_CUSTOMER_PROFILE };

function createApiNotConfiguredError(actionLabel) {
  const error = new Error(
    `Backend API is not connected yet. "${actionLabel}" will persist to the server once the NearMate backend is integrated.`
  );
  error.code = 'API_NOT_CONFIGURED';
  error.isBackendPending = true;
  return error;
}

/**
 * Returns the current temporary in-memory preview profile.
 */
export function getPreviewProfile() {
  return { ...inMemoryPreviewProfile };
}

/**
 * Updates the temporary in-memory preview profile (frontend session only, not persisted).
 */
export function updatePreviewProfile(updates) {
  inMemoryPreviewProfile = {
    ...inMemoryPreviewProfile,
    ...updates,
  };
  return getPreviewProfile();
}

/**
 * Resets the temporary in-memory preview profile back to initial sample data.
 */
export function resetPreviewProfile() {
  inMemoryPreviewProfile = { ...SAMPLE_CUSTOMER_PROFILE };
  return getPreviewProfile();
}

/**
 * Fetch the authenticated customer's profile from the backend API.
 */
export async function getCustomerProfile() {
  const client = getAuthApiClient();
  if (!client) {
    throw createApiNotConfiguredError('Fetch Customer Profile');
  }
  throw createApiNotConfiguredError('Fetch Customer Profile');
}

/**
 * Update the authenticated customer's profile via the backend API.
 *
 * @param {{ fullName: string, email: string, mobile: string, alternateMobile?: string }} _payload
 */
export async function updateCustomerProfile(_payload) {
  const client = getAuthApiClient();
  if (!client) {
    throw createApiNotConfiguredError('Update Customer Profile');
  }
  throw createApiNotConfiguredError('Update Customer Profile');
}

/**
 * Upload a new profile photograph to the backend API.
 *
 * @param {File} _file
 */
export async function uploadProfilePhoto(_file) {
  const client = getAuthApiClient();
  if (!client) {
    throw createApiNotConfiguredError('Upload Profile Photo');
  }
  throw createApiNotConfiguredError('Upload Profile Photo');
}

/**
 * Remove the customer's profile photograph via the backend API.
 */
export async function deleteProfilePhoto() {
  const client = getAuthApiClient();
  if (!client) {
    throw createApiNotConfiguredError('Delete Profile Photo');
  }
  throw createApiNotConfiguredError('Delete Profile Photo');
}

const customerProfileService = {
  SAMPLE_CUSTOMER_PROFILE,
  getPreviewProfile,
  updatePreviewProfile,
  resetPreviewProfile,
  getCustomerProfile,
  updateCustomerProfile,
  uploadProfilePhoto,
  deleteProfilePhoto,
};

export default customerProfileService;
