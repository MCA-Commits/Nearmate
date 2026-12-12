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
  PROVIDER_REGISTER_SUCCESS: 'Provider registration successful',
  LOGIN_SUCCESS: 'Login successful',
  LOGOUT_SUCCESS: 'Logout successful',
  PROFILE_FETCHED: 'Authenticated user retrieved',
  FORGOT_PASSWORD_SUCCESS:
    'If an account exists with this email, password reset instructions will be sent.',
  RESET_PASSWORD_SUCCESS:
    'Password reset successful. Please log in with your new password.',
  CHANGE_PASSWORD_SUCCESS:
    'Password changed successfully. Please sign in with your new password.',
  INVALID_CREDENTIALS: 'Invalid email/mobile or password.',
  INACTIVE_ACCOUNT: 'Account is inactive. Please contact support.',
  INVALID_OR_EXPIRED_RESET_TOKEN: 'Password reset token is invalid or has expired.',
  INCORRECT_CURRENT_PASSWORD: 'Current password is incorrect.',
  SAME_PASSWORD_ERROR: 'New password must be different from your current password.',
};
