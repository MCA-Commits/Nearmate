import ApiResponse from '../../utils/ApiResponse.js';
import asyncHandler from '../../utils/asyncHandler.js';
import { CUSTOMER_MESSAGES } from './customer.constants.js';
import customerService from './customer.service.js';

export const getMyProfile = asyncHandler(async (req, res) => {
  const profile = await customerService.getCustomerProfile(req.user.id);
  return ApiResponse.success(res, 200, CUSTOMER_MESSAGES.PROFILE_RETRIEVED, {
    profile,
  });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const profile = await customerService.updateCustomerProfile(
    req.user.id,
    req.body
  );
  return ApiResponse.success(res, 200, CUSTOMER_MESSAGES.PROFILE_UPDATED, {
    profile,
  });
});

export const uploadMyPhoto = asyncHandler(async (req, res) => {
  const profile = await customerService.uploadCustomerProfilePhoto(
    req.user.id,
    req.file
  );
  return ApiResponse.success(res, 200, CUSTOMER_MESSAGES.PHOTO_UPLOADED, {
    profile,
  });
});

export const deleteMyPhoto = asyncHandler(async (req, res) => {
  const { profile, hadPhoto } = await customerService.deleteCustomerProfilePhoto(
    req.user.id
  );
  const message = hadPhoto
    ? CUSTOMER_MESSAGES.PHOTO_DELETED
    : CUSTOMER_MESSAGES.NO_PHOTO_TO_DELETE;
  return ApiResponse.success(res, 200, message, {
    profile,
  });
});

export const getMyDashboard = asyncHandler(async (req, res) => {
  const dashboard = await customerService.getCustomerDashboard(req.user.id);
  return ApiResponse.success(
    res,
    200,
    'Customer dashboard retrieved successfully.',
    dashboard
  );
});
