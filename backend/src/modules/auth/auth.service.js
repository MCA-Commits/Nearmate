import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from '../../models/User.js';
import { getEnv } from '../../config/env.js';
import {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
} from '../../utils/tokenUtils.js';
import { AUTH_MESSAGES, USER_ROLES } from './auth.constants.js';
import { sendPasswordResetEmail } from './auth.email.js';
import { normalizeMobile } from './auth.validation.js';

const require = createRequire(import.meta.url);
const {
  createProviderModel,
  createAvailabilityModel,
  createProviderService,
  toPublicProviderDTO,
} = require('../provider/index.js');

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
 * Registers a new service provider user (role: 'provider') and creates their linked Provider profile.
 * Rolls back the User record if Provider profile creation fails.
 */
export async function registerProviderAccount({
  firstName,
  lastName,
  email,
  mobile,
  password,
  providerType,
  businessName = '',
  address,
  city,
  pinCode,
  whatsappNumber = '',
  businessDescription = '',
  yearsOfExperience = 0,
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
    role: USER_ROLES.PROVIDER,
  });

  const accessToken = generateAccessToken({ userId: user._id, role: user.role });
  const refreshToken = generateRefreshToken({ userId: user._id });
  user.refreshTokenHash = hashToken(refreshToken);

  await user.save();

  try {
    const ProviderModel = createProviderModel(mongoose);
    const AvailabilityModel = createAvailabilityModel(mongoose);
    const providerService = createProviderService({ ProviderModel, AvailabilityModel });

    const createdProvider = await providerService.createProviderProfile(user._id, {
      providerType,
      businessName: String(businessName || '').trim(),
      ownerName: `${String(firstName).trim()} ${String(lastName).trim()}`.trim(),
      contactNumber: normalizedMobile,
      whatsappNumber: whatsappNumber ? normalizeMobile(whatsappNumber) : '',
      email: normalizedEmail,
      address: String(address).trim(),
      city: String(city).trim(),
      pinCode: String(pinCode).trim(),
      businessDescription: String(businessDescription || '').trim(),
      yearsOfExperience: Number(yearsOfExperience) || 0,
    });

    return {
      user: user.toSafeObject(),
      provider: toPublicProviderDTO(createdProvider),
      tokens: {
        accessToken,
        refreshToken,
      },
    };
  } catch (err) {
    await User.deleteOne({ _id: user._id });
    if (err?.details && typeof err.details === 'object' && !Array.isArray(err.errors)) {
      err.errors = Object.entries(err.details).map(([field, message]) => ({ field, message }));
    }
    throw err;
  }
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
  if (!user || typeof user.password !== 'string' || !user.password) {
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

/**
 * Generates a single-use password reset token, stores its SHA-256 hash,
 * and sends a reset link via SMTP. Clears the stored token if email delivery fails.
 */
export async function requestPasswordReset({ email }) {
  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });

  // Return silently for unknown or inactive accounts to prevent enumeration
  if (!user || !user.isActive) {
    return;
  }

  const { FRONTEND_URL, PASSWORD_RESET_EXPIRES_MINUTES } = getEnv();
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(
    Date.now() + PASSWORD_RESET_EXPIRES_MINUTES * 60 * 1000
  );

  user.resetPasswordTokenHash = tokenHash;
  user.resetPasswordExpiresAt = expiresAt;
  await user.save();

  const baseFrontendUrl = FRONTEND_URL.replace(/\/+$/, '');
  const resetUrl = `${baseFrontendUrl}/reset-password?token=${rawToken}`;

  try {
    await sendPasswordResetEmail(user.email, resetUrl);
  } catch (err) {
    // Do not leave a usable reset token stored if email delivery fails
    await User.findByIdAndUpdate(user._id, {
      resetPasswordTokenHash: null,
      resetPasswordExpiresAt: null,
    });
    throw err;
  }
}

/**
 * Atomically verifies a single-use password reset token, updates the bcrypt password hash,
 * and clears both reset token fields and refreshTokenHash.
 */
export async function resetPasswordWithToken({ token, newPassword }) {
  const tokenHash = hashToken(String(token).trim());
  const { BCRYPT_SALT_ROUNDS } = getEnv();
  const hashedPassword = await bcrypt.hash(newPassword, BCRYPT_SALT_ROUNDS);

  const updatedUser = await User.findOneAndUpdate(
    {
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpiresAt: { $gt: new Date() },
      isActive: true,
    },
    {
      $set: {
        password: hashedPassword,
        resetPasswordTokenHash: null,
        resetPasswordExpiresAt: null,
        refreshTokenHash: null,
      },
    },
    { returnDocument: 'after' }
  );

  if (!updatedUser) {
    throw createHttpError(400, AUTH_MESSAGES.INVALID_OR_EXPIRED_RESET_TOKEN);
  }
}

/**
 * Changes the authenticated user's password after verifying their current password,
 * hashes the new password with bcrypt, and clears refreshTokenHash.
 */
export async function changeCustomerPassword(
  userId,
  { currentPassword, newPassword }
) {
  const user = await User.findById(userId).select('+password');
  if (!user || !user.isActive) {
    throw createHttpError(401, 'Account is inactive or no longer exists.');
  }

  const isCurrentValid = await bcrypt.compare(currentPassword, user.password);
  if (!isCurrentValid) {
    throw createHttpError(400, AUTH_MESSAGES.INCORRECT_CURRENT_PASSWORD);
  }

  const isSameAsCurrent = await bcrypt.compare(newPassword, user.password);
  if (isSameAsCurrent) {
    throw createHttpError(400, AUTH_MESSAGES.SAME_PASSWORD_ERROR);
  }

  const { BCRYPT_SALT_ROUNDS } = getEnv();
  user.password = await bcrypt.hash(newPassword, BCRYPT_SALT_ROUNDS);
  user.refreshTokenHash = null;
  await user.save();
}

export default {
  registerCustomer,
  registerProviderAccount,
  loginCustomer,
  logoutCustomer,
  requestPasswordReset,
  resetPasswordWithToken,
  changeCustomerPassword,
};
