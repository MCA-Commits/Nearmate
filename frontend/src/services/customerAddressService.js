import apiClient from './apiClient.js';

/**
 * Customer Address Management API service.
 * Uses the centralized Axios apiClient and in-memory JWT access token.
 */
export async function listAddresses() {
  const response = await apiClient.get('/customers/me/addresses');
  return {
    ...response.data,
    addresses: response.data?.data?.addresses || [],
  };
}

export async function getAddress(addressId) {
  const response = await apiClient.get(`/customers/me/addresses/${addressId}`);
  return {
    ...response.data,
    address: response.data?.data?.address || null,
  };
}

export async function createAddress(payload) {
  const response = await apiClient.post('/customers/me/addresses', payload);
  return {
    ...response.data,
    address: response.data?.data?.address || null,
  };
}

export async function updateAddress(addressId, payload) {
  const response = await apiClient.patch(
    `/customers/me/addresses/${addressId}`,
    payload
  );
  return {
    ...response.data,
    address: response.data?.data?.address || null,
  };
}

export async function deleteAddress(addressId) {
  const response = await apiClient.delete(`/customers/me/addresses/${addressId}`);
  return response.data;
}

export async function setDefaultAddress(addressId) {
  const response = await apiClient.patch(
    `/customers/me/addresses/${addressId}/default`
  );
  return {
    ...response.data,
    address: response.data?.data?.address || null,
  };
}

const customerAddressService = {
  listAddresses,
  getAddress,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
};

export default customerAddressService;
