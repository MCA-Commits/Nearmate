import { v2 as cloudinary } from 'cloudinary';
import { validateCloudinaryConfig } from '../../config/env.js';

let customStorageProvider = null;

/**
 * Optional storage override for automated testing without live Cloudinary credentials.
 */
export function setStorageProvider(provider) {
  customStorageProvider = provider;
}

function getConfiguredCloudinary() {
  const env = validateCloudinaryConfig();
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  return cloudinary;
}

/**
 * Uploads an image buffer to Cloudinary under nearmate/customers/avatars.
 *
 * @param {Buffer} fileBuffer
 * @param {{ userId: string, mimetype: string }} options
 * @returns {Promise<{ url: string, publicId: string }>}
 */
export async function uploadProfileImageBuffer(fileBuffer, { userId, mimetype }) {
  if (customStorageProvider?.uploadProfileImageBuffer) {
    return customStorageProvider.uploadProfileImageBuffer(fileBuffer, {
      userId,
      mimetype,
    });
  }

  const client = getConfiguredCloudinary();
  const base64Data = fileBuffer.toString('base64');
  const dataUri = `data:${mimetype};base64,${base64Data}`;

  const result = await client.uploader.upload(dataUri, {
    folder: 'nearmate/customers/avatars',
    public_id: `customer_${userId}_${Date.now()}`,
    resource_type: 'image',
    overwrite: true,
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
}

/**
 * Deletes an image asset from Cloudinary by publicId.
 *
 * @param {string} publicId
 */
export async function deleteProfileImage(publicId) {
  if (!publicId) {
    return;
  }

  if (customStorageProvider?.deleteProfileImage) {
    return customStorageProvider.deleteProfileImage(publicId);
  }

  const client = getConfiguredCloudinary();
  await client.uploader.destroy(publicId, { resource_type: 'image' });
}

export default {
  setStorageProvider,
  uploadProfileImageBuffer,
  deleteProfileImage,
};
