const crypto = require('crypto');
const path = require('path');
const {
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_DOCUMENT_MIME_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  MAX_DOCUMENT_SIZE_BYTES,
} = require('../constants/providerConstants');
const { ModuleError } = require('../utils/ModuleError');

const ALLOWED_EXTENSIONS_BY_MIME = Object.freeze({
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'application/pdf': ['.pdf'],
});

const UPLOAD_SCOPE_FOLDERS = Object.freeze({
  profile: 'nearmate/providers/profile',
  business: 'nearmate/providers/business',
  service: 'nearmate/providers/services',
  verification_identity: 'nearmate/providers/verification/identity',
  verification_business: 'nearmate/providers/verification/business',
});

function resolveSharedCloudinary() {
  const candidatePaths = [
    '../../../config/cloudinary',
    '../../../services/cloudinaryService',
    '../../../utils/cloudinary',
  ];

  for (const modulePath of candidatePaths) {
    try {
      const loaded = require(modulePath);
      if (loaded) return loaded;
    } catch {
      // Optional shared Cloudinary integration
    }
  }
  return null;
}

function isCloudinaryConfigured(env = process.env) {
  return Boolean(
    env.CLOUDINARY_URL ||
      (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET)
  );
}

/**
 * Validates file type, extension, and byte size prior to upload.
 */
function validateUploadFile(file, { scope = 'profile' } = {}) {
  if (!file || typeof file !== 'object') {
    throw new ModuleError(400, 'No file payload was provided.');
  }

  const isDocumentScope = scope === 'verification_identity' || scope === 'verification_business';
  const allowedMimes = isDocumentScope ? ALLOWED_DOCUMENT_MIME_TYPES : ALLOWED_IMAGE_MIME_TYPES;
  const maxBytes = isDocumentScope ? MAX_DOCUMENT_SIZE_BYTES : MAX_IMAGE_SIZE_BYTES;

  const mimeType = String(file.mimeType || file.mimetype || '').toLowerCase().trim();
  if (!allowedMimes.includes(mimeType)) {
    throw new ModuleError(
      400,
      `Unsupported file type "${mimeType || 'unknown'}". Allowed types: ${allowedMimes.join(', ')}.`
    );
  }

  const size = Number(file.size ?? (file.buffer ? file.buffer.length : 0));
  if (Number.isNaN(size) || size <= 0) {
    throw new ModuleError(400, 'File size must be greater than 0 bytes.');
  }
  if (size > maxBytes) {
    throw new ModuleError(
      400,
      `File exceeds the maximum allowed size of ${Math.round(maxBytes / (1024 * 1024))} MB.`
    );
  }

  const originalName = String(file.originalName || file.originalname || file.fileName || '').trim();
  if (originalName) {
    const ext = path.extname(originalName).toLowerCase();
    const expectedExts = ALLOWED_EXTENSIONS_BY_MIME[mimeType] || [];
    if (ext && expectedExts.length > 0 && !expectedExts.includes(ext)) {
      throw new ModuleError(
        400,
        `File extension "${ext}" does not match MIME type "${mimeType}".`
      );
    }
  }

  return {
    mimeType,
    size,
    originalName: originalName || `upload-${Date.now()}`,
    folder: UPLOAD_SCOPE_FOLDERS[scope] || UPLOAD_SCOPE_FOLDERS.profile,
  };
}

/**
 * Creates a signed upload parameter payload for direct browser -> Cloudinary uploads
 * without exposing API secrets to the client.
 */
function createSignedUploadParams({ scope = 'profile', userId }, env = process.env) {
  if (!isCloudinaryConfigured(env)) {
    throw new ModuleError(
      503,
      'Cloudinary upload credentials are not configured in environment variables.'
    );
  }

  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    throw new ModuleError(
      503,
      'CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET are required for signed uploads.'
    );
  }

  const folder = `${UPLOAD_SCOPE_FOLDERS[scope] || UPLOAD_SCOPE_FOLDERS.profile}/${userId}`;
  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign = `folder=${folder}&timestamp=${timestamp}${env.CLOUDINARY_API_SECRET}`;
  const signature = crypto.createHash('sha1').update(paramsToSign).digest('hex');

  return {
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    timestamp,
    folder,
    signature,
    uploadUrl: `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/auto/upload`,
  };
}

/**
 * Creates an upload service wrapping either the shared Cloudinary integration
 * or a clean integration interface when Cloudinary is not yet mounted.
 */
function createUploadService({ cloudinaryAdapter = null } = {}) {
  const sharedCloudinary = cloudinaryAdapter || resolveSharedCloudinary();

  return {
    validateUploadFile,

    getUploadConfigurationStatus() {
      return {
        cloudinaryConfigured: isCloudinaryConfigured() || Boolean(sharedCloudinary),
        maxImageSizeMb: MAX_IMAGE_SIZE_BYTES / (1024 * 1024),
        maxDocumentSizeMb: MAX_DOCUMENT_SIZE_BYTES / (1024 * 1024),
        allowedImageMimeTypes: ALLOWED_IMAGE_MIME_TYPES,
        allowedDocumentMimeTypes: ALLOWED_DOCUMENT_MIME_TYPES,
      };
    },

    createSignedUploadParams(params) {
      return createSignedUploadParams(params);
    },

    async uploadAsset(file, { scope = 'profile', userId } = {}) {
      const validated = validateUploadFile(file, { scope });
      const folder = `${validated.folder}/${userId || 'shared'}`;

      if (sharedCloudinary && typeof sharedCloudinary.uploadBuffer === 'function' && file.buffer) {
        const uploaded = await sharedCloudinary.uploadBuffer(file.buffer, {
          folder,
          resource_type: validated.mimeType === 'application/pdf' ? 'raw' : 'image',
        });
        return {
          url: uploaded.secure_url || uploaded.url,
          publicId: uploaded.public_id || '',
          fileName: validated.originalName,
          mimeType: validated.mimeType,
          size: validated.size,
          uploadedAt: new Date(),
        };
      }

      if (
        sharedCloudinary &&
        sharedCloudinary.uploader &&
        typeof sharedCloudinary.uploader.upload === 'function' &&
        file.dataUri
      ) {
        const uploaded = await sharedCloudinary.uploader.upload(file.dataUri, {
          folder,
          resource_type: validated.mimeType === 'application/pdf' ? 'raw' : 'image',
        });
        return {
          url: uploaded.secure_url || uploaded.url,
          publicId: uploaded.public_id || '',
          fileName: validated.originalName,
          mimeType: validated.mimeType,
          size: validated.size,
          uploadedAt: new Date(),
        };
      }

      throw new ModuleError(
        503,
        'File upload storage adapter (Cloudinary) is not configured. Configure shared Cloudinary integration or submit signed upload URLs.'
      );
    },
  };
}

module.exports = {
  UPLOAD_SCOPE_FOLDERS,
  validateUploadFile,
  createSignedUploadParams,
  createUploadService,
  isCloudinaryConfigured,
};
