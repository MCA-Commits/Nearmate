import bcrypt from 'bcryptjs';
import User from '../../models/User.js';
import { getEnv } from '../../config/env.js';
import {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
} from '../../utils/tokenUtils.js';
import { AUTH_MESSAGES, USER_ROLES } from './auth.constants.js';
import { normalizeMobile } from './auth.validation.js';

function createHttpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

/**
 * Registers a new customer, stores a bcrypt password hash and SHA-256 refresh token hash,
 * and returns safe user details with access and refresh tokens.
 */
export async function registerCustomer({
  firstName,
  lastName,
  email,
  mobile,
  password,
}) {
  const normalizedEmail = String(email).trim().toLowerCase();
  const normalizedMobile = normalizeMobile(mobile);

  const existingUser = await User.findOne({
    $or: [{ email: normalizedEmail }, { mobile: normalizedMobile }],
  });

  if (existingUser) {
    if (existingUser.email === normalizedEmail) {
      throw createHttpError(409, 'An account with this email already exists.');
    }
    throw createHttpError(409, 'An account with this mobile number already exists.');
  }

  const { BCRYPT_SALT_ROUNDS } = getEnv();
  const hashedPassword = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  const user = new User({
    firstName: String(firstName).trim(),
    lastName: String(lastName).trim(),
    email: normalizedEmail,
    mobile: normalizedMobile,
    password: hashedPassword,
    role: USER_ROLES.CUSTOMER,
  });

  const accessToken = generateAccessToken({ userId: user._id, role: user.role });
  const refreshToken = generateRefreshToken({ userId: user._id });
  user.refreshTokenHash = hashToken(refreshToken);

  await user.save();

  return {
    user: user.toSafeObject(),
    tokens: {
      accessToken,
      refreshToken,
    },
  };
}

/**
 * Authenticates a customer using either email or mobile number and password.
 */
export async function loginCustomer({ identifier, password }) {
  const rawIdentifier = String(identifier).trim();
  const isEmail = rawIdentifier.includes('@');

  const query = isEmail
    ? { email: rawIdentifier.toLowerCase() }
    : { mobile: normalizeMobile(rawIdentifier) };

  const user = await User.findOne(query).select('+password');
  if (!user) {
    throw createHttpError(401, AUTH_MESSAGES.INVALID_CREDENTIALS);
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw createHttpError(401, AUTH_MESSAGES.INVALID_CREDENTIALS);
  }

  if (!user.isActive) {
    throw createHttpError(401, AUTH_MESSAGES.INACTIVE_ACCOUNT);
  }

  const accessToken = generateAccessToken({ userId: user._id, role: user.role });
  const refreshToken = generateRefreshToken({ userId: user._id });

  user.refreshTokenHash = hashToken(refreshToken);
  user.lastLoginAt = new Date();
  await user.save();

  return {
    user: user.toSafeObject(),
    tokens: {
      accessToken,
      refreshToken,
    },
  };
}

/**
 * Invalidates the stored refresh token hash for the authenticated user.
 * Note: Stateless JWT access tokens remain valid until their short expiration.
 */
export async function logoutCustomer(userId) {
  await User.findByIdAndUpdate(userId, { refreshTokenHash: null });
}

export default {
  registerCustomer,
  loginCustomer,
  logoutCustomer,
};
