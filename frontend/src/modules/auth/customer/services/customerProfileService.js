/* global FormData */
import apiClient from '../../../../services/apiClient.js';

function normalizeProfile(rawProfile) {
  if (!rawProfile) {
    return null;
  }

  const firstName = rawProfile.firstName || '';
  const lastName = rawProfile.lastName || '';
  const fullName = rawProfile.fullName || `${firstName} ${lastName}`.trim();
  const formattedCreatedAt = rawProfile.createdAt
    ? new Date(rawProfile.createdAt).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : '';

  return {
    id: rawProfile.id || '',
    firstName,
    lastName,
    fullName,
    email: rawProfile.email || '',
    mobile: rawProfile.mobile || '',
    alternateMobile: rawProfile.alternateMobile || '',
    profilePhoto: rawProfile.profilePhoto || null,
    photoUrl: rawProfile.profilePhoto?.url || '',
    role: rawProfile.role || 'customer',
    createdAt: formattedCreatedAt,
    updatedAt: rawProfile.updatedAt || '',
  };
}

/**
 * Fetch the authenticated customer's profile from GET /customers/me.
 */
export async function getProfile() {
  const response = await apiClient.get('/customers/me');
  return {
    ...response.data,
    profile: normalizeProfile(response.data?.data?.profile),
  };
}

/**
 * Update permitted customer profile fields via PATCH /customers/me.
 *
 * @param {{ firstName: string, lastName: string, mobile: string, alternateMobile?: string }} profileData
 */
export async function updateProfile(profileData) {
  const payload = {
    firstName: String(profileData.firstName || '').trim(),
    lastName: String(profileData.lastName || '').trim(),
    mobile: String(profileData.mobile || '').replace(/[\s-]/g, '').trim(),
    alternateMobile: String(profileData.alternateMobile || '').replace(/[\s-]/g, '').trim(),
  };

  const response = await apiClient.patch('/customers/me', payload);
  return {
    ...response.data,
    profile: normalizeProfile(response.data?.data?.profile),
  };
}

/**
 * Upload a new profile photograph via POST /customers/me/photo (multipart field: "photo").
 *
 * @param {File} file
 */
export async function uploadProfilePhoto(file) {
  const formData = new FormData();
  formData.append('photo', file);

  const response = await apiClient.post('/customers/me/photo', formData);
  return {
    ...response.data,
    profile: normalizeProfile(response.data?.data?.profile),
  };
}

/**
 * Delete the customer's profile photograph via DELETE /customers/me/photo.
 */
export async function deleteProfilePhoto() {
  const response = await apiClient.delete('/customers/me/photo');
  return {
    ...response.data,
    profile: normalizeProfile(response.data?.data?.profile),
  };
}

const customerProfileService = {
  getProfile,
  updateProfile,
  uploadProfilePhoto,
  deleteProfilePhoto,
};

export default customerProfileService;
