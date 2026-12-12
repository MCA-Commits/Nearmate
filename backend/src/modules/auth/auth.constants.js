export const USER_ROLES = {
  CUSTOMER: 'customer',
  PROVIDER: 'provider',
  ADMIN: 'admin',
};

export const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

export const PASSWORD_POLICY = {
  MIN_LENGTH: 8,
  MAX_UTF8_BYTES: 72,
};

export const AUTH_MESSAGES = {
  REGISTER_SUCCESS: 'Registration successful',
  LOGIN_SUCCESS: 'Login successful',
  LOGOUT_SUCCESS: 'Logout successful',
  PROFILE_FETCHED: 'Authenticated user retrieved',
  INVALID_CREDENTIALS: 'Invalid email/mobile or password.',
  INACTIVE_ACCOUNT: 'Account is inactive. Please contact support.',
};
