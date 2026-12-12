const {
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_DOCUMENT_MIME_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  MAX_DOCUMENT_SIZE_BYTES,
} = require('../constants/providerConstants');

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^\+?[0-9\s-]{7,18}$/;
const PIN_REGEX = /^\d{6}$/;
const TIME_24H_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

function isValidObjectId(value) {
  return typeof value === 'string' && OBJECT_ID_REGEX.test(value.trim());
}

function normalizePhoneDigits(phone) {
  return String(phone || '').replace(/[^\d]/g, '');
}

function isValidPhone(phone) {
  if (typeof phone !== 'string') return false;
  const trimmed = phone.trim();
  if (!PHONE_REGEX.test(trimmed)) return false;
  const digits = normalizePhoneDigits(trimmed);
  return digits.length >= 10 && digits.length <= 15;
}

function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
}

function isValidPinCode(pinCode) {
  return typeof pinCode === 'string' && PIN_REGEX.test(pinCode.trim());
}

function isValidTime24h(value) {
  return typeof value === 'string' && TIME_24H_REGEX.test(value.trim());
}

function timeToMinutes(timeStr) {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

function isSafeMediaUrl(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Validates and normalizes an uploaded image or document metadata object.
 */
function validateMediaAsset(asset, options = {}) {
  const {
    kind = 'image',
    allowedMimeTypes = kind === 'document' ? ALLOWED_DOCUMENT_MIME_TYPES : ALLOWED_IMAGE_MIME_TYPES,
    maxSizeBytes = kind === 'document' ? MAX_DOCUMENT_SIZE_BYTES : MAX_IMAGE_SIZE_BYTES,
    requireDocType = false,
  } = options;

  if (typeof asset === 'string') {
    if (!isSafeMediaUrl(asset)) {
      return { error: 'Media URL must be a valid http(s) URL or relative upload path.' };
    }
    if (requireDocType) {
      return { error: 'Document type (docType) is required for verification documents.' };
    }
    return {
      value: {
        url: asset.trim(),
        publicId: '',
        caption: '',
        mimeType: '',
        size: 0,
        uploadedAt: new Date(),
      },
    };
  }

  if (!asset || typeof asset !== 'object') {
    return { error: 'Invalid media asset payload.' };
  }

  if (!isSafeMediaUrl(asset.url)) {
    return { error: 'Media URL must be a valid http(s) URL or relative upload path.' };
  }

  if (asset.mimeType && !allowedMimeTypes.includes(String(asset.mimeType).toLowerCase())) {
    return {
      error: `Unsupported file type "${asset.mimeType}". Allowed: ${allowedMimeTypes.join(', ')}.`,
    };
  }

  if (asset.size !== undefined && asset.size !== null) {
    const numericSize = Number(asset.size);
    if (Number.isNaN(numericSize) || numericSize < 0 || numericSize > maxSizeBytes) {
      return {
        error: `File size exceeds the ${Math.round(maxSizeBytes / (1024 * 1024))} MB limit.`,
      };
    }
  }

  if (requireDocType && (!asset.docType || !String(asset.docType).trim())) {
    return { error: 'Document type (docType) is required.' };
  }

  const normalized = {
    url: String(asset.url).trim(),
    publicId: asset.publicId ? String(asset.publicId).trim() : '',
    mimeType: asset.mimeType ? String(asset.mimeType).toLowerCase().trim() : '',
    size: asset.size ? Number(asset.size) : 0,
    uploadedAt: asset.uploadedAt ? new Date(asset.uploadedAt) : new Date(),
  };

  if (requireDocType) {
    normalized.docType = String(asset.docType).trim();
    normalized.docNumberMasked = asset.docNumberMasked ? String(asset.docNumberMasked).trim().slice(0, 40) : '';
    normalized.fileName = asset.fileName ? String(asset.fileName).trim().slice(0, 200) : '';
  } else {
    normalized.caption = asset.caption ? String(asset.caption).trim().slice(0, 200) : '';
  }

  return { value: normalized };
}

module.exports = {
  isValidObjectId,
  isValidPhone,
  isValidEmail,
  isValidPinCode,
  isValidTime24h,
  timeToMinutes,
  isSafeMediaUrl,
  validateMediaAsset,
};
