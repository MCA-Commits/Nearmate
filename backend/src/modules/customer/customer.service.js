import User from '../../models/User.js';
import { normalizeMobile } from '../auth/auth.validation.js';
import { CUSTOMER_MESSAGES } from './customer.constants.js';
import {
  deleteProfileImage,
  uploadProfileImageBuffer,
} from './customer.storage.js';

function createHttpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

/**
 * Retrieves the authenticated customer's profile from MongoDB.
 */
export async function getCustomerProfile(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw createHttpError(404, CUSTOMER_MESSAGES.CUSTOMER_NOT_FOUND);
  }
  return user.toProfileObject();
}

/**
 * Updates permitted customer profile fields (firstName, lastName, mobile, alternateMobile).
 */
export async function updateCustomerProfile(
  userId,
  { firstName, lastName, mobile, alternateMobile = '' }
) {
  const normalizedMobile = normalizeMobile(mobile);
  const normalizedAlternate = alternateMobile
    ? normalizeMobile(alternateMobile)
    : '';

  const duplicateMobileOwner = await User.findOne({
    mobile: normalizedMobile,
    _id: { $ne: userId },
  });

  if (duplicateMobileOwner) {
    throw createHttpError(409, 'An account with this mobile number already exists.');
  }

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        firstName: String(firstName).trim(),
        lastName: String(lastName).trim(),
        mobile: normalizedMobile,
        alternateMobile: normalizedAlternate,
      },
    },
    { returnDocument: 'after', runValidators: true }
  );

  if (!updatedUser) {
    throw createHttpError(404, CUSTOMER_MESSAGES.CUSTOMER_NOT_FOUND);
  }

  return updatedUser.toProfileObject();
}

/**
 * Uploads a new profile photo to Cloudinary, updates MongoDB, and cleans up the previous photo.
 */
export async function uploadCustomerProfilePhoto(userId, file) {
  if (!file || !file.buffer) {
    throw createHttpError(400, 'Please attach an image file under field "photo".');
  }

  const user = await User.findById(userId);
  if (!user) {
    throw createHttpError(404, CUSTOMER_MESSAGES.CUSTOMER_NOT_FOUND);
  }

  const previousPublicId = user.profilePhoto?.publicId || '';

  const uploaded = await uploadProfileImageBuffer(file.buffer, {
    userId: String(user._id),
    mimetype: file.mimetype,
  });

  user.profilePhoto = {
    url: uploaded.url,
    publicId: uploaded.publicId,
  };
  await user.save();

  if (previousPublicId && previousPublicId !== uploaded.publicId) {
    await deleteProfileImage(previousPublicId);
  }

  return user.toProfileObject();
}

/**
 * Deletes the authenticated customer's profile photo from storage and clears it in MongoDB.
 */
export async function deleteCustomerProfilePhoto(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw createHttpError(404, CUSTOMER_MESSAGES.CUSTOMER_NOT_FOUND);
  }

  const existingPublicId = user.profilePhoto?.publicId || '';
  const hasPhoto = Boolean(user.profilePhoto?.url || existingPublicId);

  if (!hasPhoto) {
    return {
      profile: user.toProfileObject(),
      hadPhoto: false,
    };
  }

  if (existingPublicId) {
    await deleteProfileImage(existingPublicId);
  }

  user.profilePhoto = null;
  await user.save();

  return {
    profile: user.toProfileObject(),
    hadPhoto: true,
  };
}

export default {
  getCustomerProfile,
  updateCustomerProfile,
  uploadCustomerProfilePhoto,
  deleteCustomerProfilePhoto,
};
