import ApiResponse from '../../utils/ApiResponse.js';
import asyncHandler from '../../utils/asyncHandler.js';
import addressService from './address.service.js';

export const getAddresses = asyncHandler(async (req, res) => {
  const addresses = await addressService.listAddresses(req.user.id);
  return ApiResponse.success(res, 200, 'Addresses retrieved successfully.', {
    addresses,
  });
});

export const createAddress = asyncHandler(async (req, res) => {
  const address = await addressService.createAddress(req.user.id, req.body);
  return ApiResponse.success(res, 201, 'Address created successfully.', {
    address,
  });
});

export const getAddress = asyncHandler(async (req, res) => {
  const address = await addressService.getAddressById(
    req.user.id,
    req.params.addressId
  );
  return ApiResponse.success(res, 200, 'Address retrieved successfully.', {
    address,
  });
});

export const updateAddress = asyncHandler(async (req, res) => {
  const address = await addressService.updateAddress(
    req.user.id,
    req.params.addressId,
    req.body
  );
  return ApiResponse.success(res, 200, 'Address updated successfully.', {
    address,
  });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  await addressService.deleteAddress(req.user.id, req.params.addressId);
  return ApiResponse.success(res, 200, 'Address deleted successfully.', null);
});

export const setDefaultAddress = asyncHandler(async (req, res) => {
  const address = await addressService.setDefaultAddress(
    req.user.id,
    req.params.addressId
  );
  return ApiResponse.success(
    res,
    200,
    'Default address updated successfully.',
    { address }
  );
});
