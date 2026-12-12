const {
  PROVIDER_TYPES,
  MAX_VERIFICATION_DOCS,
} = require('../constants/providerConstants');
const { validateMediaAsset } = require('./validationHelpers');

const FORBIDDEN_ADMIN_KEYS = ['status', 'reviewedBy', 'reviewedAt', 'rejectionReason', 'approved'];

function validateVerificationPayload(payload = {}, { providerType = PROVIDER_TYPES.INDIVIDUAL } = {}) {
  const errors = {};
  const data = {};

  for (const key of FORBIDDEN_ADMIN_KEYS) {
    if (Object.prototype.hasOwnProperty.call(payload, key)) {
      errors[key] = 'Only Module 5 Administrators can approve, reject, or set verification status.';
    }
  }

  if (!Array.isArray(payload.identityDocuments) || payload.identityDocuments.length === 0) {
    errors.identityDocuments = 'At least one identity document is required for verification.';
  } else if (payload.identityDocuments.length > MAX_VERIFICATION_DOCS) {
    errors.identityDocuments = `You can upload up to ${MAX_VERIFICATION_DOCS} identity documents.`;
  } else {
    const docs = [];
    for (const item of payload.identityDocuments) {
      const { value, error } = validateMediaAsset(item, {
        kind: 'document',
        requireDocType: true,
      });
      if (error) {
        errors.identityDocuments = error;
        break;
      }
      docs.push(value);
    }
    if (!errors.identityDocuments) {
      data.identityDocuments = docs;
    }
  }

  if (payload.businessDocuments !== undefined) {
    if (!Array.isArray(payload.businessDocuments)) {
      errors.businessDocuments = 'Business documents must be an array.';
    } else if (payload.businessDocuments.length > MAX_VERIFICATION_DOCS) {
      errors.businessDocuments = `You can upload up to ${MAX_VERIFICATION_DOCS} business documents.`;
    } else if (providerType === PROVIDER_TYPES.BUSINESS && payload.businessDocuments.length === 0) {
      errors.businessDocuments = 'At least one business registration or shop document is required for business providers.';
    } else {
      const docs = [];
      for (const item of payload.businessDocuments) {
        const { value, error } = validateMediaAsset(item, {
          kind: 'document',
          requireDocType: true,
        });
        if (error) {
          errors.businessDocuments = error;
          break;
        }
        docs.push(value);
      }
      if (!errors.businessDocuments) {
        data.businessDocuments = docs;
      }
    }
  } else if (providerType === PROVIDER_TYPES.BUSINESS) {
    errors.businessDocuments = 'At least one business registration or shop document is required for business providers.';
  } else {
    data.businessDocuments = [];
  }

  if (payload.notes !== undefined) {
    const notes = String(payload.notes || '').trim();
    if (notes.length > 500) {
      errors.notes = 'Submission notes must not exceed 500 characters.';
    } else {
      data.notes = notes;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    data,
  };
}

module.exports = {
  validateVerificationPayload,
};
