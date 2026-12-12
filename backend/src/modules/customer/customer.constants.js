export const ALLOWED_PROFILE_UPDATE_FIELDS = [
  'firstName',
  'lastName',
  'mobile',
  'alternateMobile',
];

export const PROTECTED_PROFILE_FIELDS = [
  'id',
  '_id',
  'role',
  'isActive',
  'password',
  'refreshTokenHash',
  'resetPasswordTokenHash',
  'resetPasswordExpiresAt',
  'isEmailVerified',
  'isMobileVerified',
  'profilePhoto',
  'createdAt',
  'updatedAt',
];

export const ALLOWED_PHOTO_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
];

export const ALLOWED_PHOTO_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];

export const MAX_PHOTO_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const CUSTOMER_MESSAGES = {
  PROFILE_RETRIEVED: 'Customer profile retrieved successfully.',
  PROFILE_UPDATED: 'Customer profile updated successfully.',
  PHOTO_UPLOADED: 'Profile photo uploaded successfully.',
  PHOTO_DELETED: 'Profile photo removed successfully.',
  NO_PHOTO_TO_DELETE: 'No profile photo exists to remove.',
  CUSTOMER_NOT_FOUND: 'Customer account not found.',
};
