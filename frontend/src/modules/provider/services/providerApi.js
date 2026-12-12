import { apiRequest } from './apiClient.js';
import { validateFileSelection } from '../utils/validation.js';

export async function createProviderProfile(payload) {
  const response = await apiRequest('/api/providers/profile', {
    method: 'POST',
    body: payload,
  });
  return response?.data;
}

export async function getMyProviderProfile() {
  const response = await apiRequest('/api/providers/me');
  return response?.data;
}

export async function updateMyProviderProfile(payload) {
  const response = await apiRequest('/api/providers/me', {
    method: 'PUT',
    body: payload,
  });
  return response?.data;
}

export async function getPublicProviderById(providerId) {
  const response = await apiRequest(`/api/providers/${encodeURIComponent(providerId)}`);
  return response?.data;
}

export async function getCategories() {
  const response = await apiRequest('/api/providers/categories');
  return response?.data || [];
}

export async function getUploadConfig() {
  const response = await apiRequest('/api/providers/uploads/config');
  return response?.data;
}

/**
 * Validates and uploads a selected File to Cloudinary using signed upload parameters
 * issued by `/api/providers/uploads/sign`. Never embeds secrets in frontend code.
 */
export async function uploadProviderFile(file, scope = 'profile') {
  const isDocScope = scope === 'verification_identity' || scope === 'verification_business';
  const validationError = validateFileSelection(file, isDocScope ? 'document' : 'image');
  if (validationError) {
    throw new Error(validationError);
  }

  const signResponse = await apiRequest('/api/providers/uploads/sign', {
    method: 'POST',
    body: { scope },
  });

  const signData = signResponse?.data;
  if (!signData?.uploadUrl || !signData?.signature) {
    throw new Error('Signed upload parameters were not returned by the server.');
  }

  const formData = new window.FormData();
  formData.append('file', file);
  formData.append('api_key', signData.apiKey);
  formData.append('timestamp', String(signData.timestamp));
  formData.append('signature', signData.signature);
  formData.append('folder', signData.folder);

  const cloudResponse = await window.fetch(signData.uploadUrl, {
    method: 'POST',
    body: formData,
  });

  const cloudPayload = await cloudResponse.json();
  if (!cloudResponse.ok) {
    throw new Error(cloudPayload?.error?.message || 'Cloud upload failed.');
  }

  return {
    url: cloudPayload.secure_url || cloudPayload.url,
    publicId: cloudPayload.public_id || '',
    fileName: file.name,
    mimeType: file.type,
    size: file.size,
    uploadedAt: new Date().toISOString(),
  };
}
