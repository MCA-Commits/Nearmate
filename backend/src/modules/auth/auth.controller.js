import ApiResponse from '../../utils/ApiResponse.js';
import asyncHandler from '../../utils/asyncHandler.js';
import { AUTH_MESSAGES } from './auth.constants.js';
import authService from './auth.service.js';

export const register = asyncHandler(async (req, res) => {
  const result = await authService.registerCustomer(req.body);
  return ApiResponse.success(res, 201, AUTH_MESSAGES.REGISTER_SUCCESS, result);
});

export const registerProvider = asyncHandler(async (req, res) => {
  const result = await authService.registerProviderAccount(req.body);
  return ApiResponse.success(
    res,
    201,
    AUTH_MESSAGES.PROVIDER_REGISTER_SUCCESS,
    result
  );
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.loginCustomer(req.body);
  return ApiResponse.success(res, 200, AUTH_MESSAGES.LOGIN_SUCCESS, result);
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logoutCustomer(req.user.id);
  return ApiResponse.success(res, 200, AUTH_MESSAGES.LOGOUT_SUCCESS, null);
});

export const getMe = asyncHandler(async (req, res) => {
  return ApiResponse.success(res, 200, AUTH_MESSAGES.PROFILE_FETCHED, {
    user: req.user,
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  await authService.requestPasswordReset(req.body);
  return ApiResponse.success(
    res,
    200,
    AUTH_MESSAGES.FORGOT_PASSWORD_SUCCESS,
    null
  );
});

export const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPasswordWithToken(req.body);
  return ApiResponse.success(
    res,
    200,
    AUTH_MESSAGES.RESET_PASSWORD_SUCCESS,
    null
  );
});

export const changePassword = asyncHandler(async (req, res) => {
  await authService.changeCustomerPassword(req.user.id, req.body);
  return ApiResponse.success(
    res,
    200,
    AUTH_MESSAGES.CHANGE_PASSWORD_SUCCESS,
    null
  );
});
