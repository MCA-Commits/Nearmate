const {
  PROVIDER_TYPES,
  PROVIDER_TYPE_VALUES,
  MAX_BUSINESS_IMAGES,
} = require('../constants/providerConstants');
const {
  isValidPhone,
  isValidEmail,
  isValidPinCode,
  validateMediaAsset,
} = require('./validationHelpers');

const FORBIDDEN_VERIFICATION_KEYS = ['verification', 'verificationStatus', 'isVerified', 'reviewedBy', 'reviewedAt', 'rejectionReason'];

function validateLocationInput(locationInput) {
  if (locationInput === undefined || locationInput === null) {
    return { value: undefined };
  }

  if (typeof locationInput !== 'object') {
    return { error: 'Location must be an object.' };
  }

  let coordinates = locationInput.coordinates;
  if (
    !Array.isArray(coordinates) &&
    locationInput.longitude !== undefined &&
    locationInput.latitude !== undefined
  ) {
    coordinates = [Number(locationInput.longitude), Number(locationInput.latitude)];
  }

  const result = {
    type: 'Point',
    landmark: locationInput.landmark ? String(locationInput.landmark).trim().slice(0, 150) : '',
  };

  if (coordinates !== undefined) {
    if (!Array.isArray(coordinates) || coordinates.length !== 2) {
      return { error: 'Location coordinates must be [longitude, latitude].' };
    }
    const [lng, lat] = coordinates.map(Number);
    if (
      Number.isNaN(lng) ||
      Number.isNaN(lat) ||
      lng < -180 ||
      lng > 180 ||
      lat < -90 ||
      lat > 90
    ) {
      return { error: 'Location coordinates must contain valid longitude (-180..180) and latitude (-90..90).' };
    }
    result.coordinates = [lng, lat];
  }

  return { value: result };
}

function validateProviderPayload(payload = {}, { isUpdate = false } = {}) {
  const errors = {};
  const data = {};

  for (const key of FORBIDDEN_VERIFICATION_KEYS) {
    if (Object.prototype.hasOwnProperty.call(payload, key)) {
      errors[key] = 'Verification fields cannot be modified through profile endpoints.';
    }
  }

  if (!isUpdate || payload.providerType !== undefined) {
    if (!PROVIDER_TYPE_VALUES.includes(payload.providerType)) {
      errors.providerType = `Provider type must be one of: ${PROVIDER_TYPE_VALUES.join(', ')}.`;
    } else {
      data.providerType = payload.providerType;
    }
  }

  const effectiveType = data.providerType || payload.providerType;
  if (payload.businessName !== undefined) {
    const trimmed = String(payload.businessName).trim();
    if (effectiveType === PROVIDER_TYPES.BUSINESS && trimmed.length < 2) {
      errors.businessName = 'Business name is required for business/shop providers.';
    } else if (trimmed.length > 120) {
      errors.businessName = 'Business name must not exceed 120 characters.';
    } else {
      data.businessName = trimmed;
    }
  } else if (!isUpdate && effectiveType === PROVIDER_TYPES.BUSINESS) {
    errors.businessName = 'Business name is required for business/shop providers.';
  }

  if (!isUpdate || payload.ownerName !== undefined) {
    const trimmed = String(payload.ownerName || '').trim();
    if (trimmed.length < 2 || trimmed.length > 100) {
      errors.ownerName = 'Owner/worker name must be between 2 and 100 characters.';
    } else {
      data.ownerName = trimmed;
    }
  }

  if (!isUpdate || payload.contactNumber !== undefined) {
    const contact = String(payload.contactNumber || '').trim();
    if (!isValidPhone(contact)) {
      errors.contactNumber = 'Please enter a valid 10-15 digit contact number.';
    } else {
      data.contactNumber = contact;
    }
  }

  if (payload.whatsappNumber !== undefined) {
    const whatsapp = String(payload.whatsappNumber || '').trim();
    if (whatsapp && !isValidPhone(whatsapp)) {
      errors.whatsappNumber = 'Please enter a valid 10-15 digit WhatsApp number.';
    } else {
      data.whatsappNumber = whatsapp;
    }
  }

  if (!isUpdate || payload.email !== undefined) {
    const email = String(payload.email || '').trim().toLowerCase();
    if (!isValidEmail(email)) {
      errors.email = 'Please enter a valid email address.';
    } else {
      data.email = email;
    }
  }

  if (payload.businessDescription !== undefined) {
    const desc = String(payload.businessDescription || '').trim();
    if (desc.length > 1500) {
      errors.businessDescription = 'Business description must not exceed 1500 characters.';
    } else {
      data.businessDescription = desc;
    }
  }

  if (payload.yearsOfExperience !== undefined && payload.yearsOfExperience !== '') {
    const years = Number(payload.yearsOfExperience);
    if (Number.isNaN(years) || years < 0 || years > 80) {
      errors.yearsOfExperience = 'Years of experience must be between 0 and 80.';
    } else {
      data.yearsOfExperience = years;
    }
  }

  if (!isUpdate || payload.address !== undefined) {
    const address = String(payload.address || '').trim();
    if (address.length < 5 || address.length > 300) {
      errors.address = 'Address must be between 5 and 300 characters.';
    } else {
      data.address = address;
    }
  }

  if (!isUpdate || payload.city !== undefined) {
    const city = String(payload.city || '').trim();
    if (city.length < 2 || city.length > 100) {
      errors.city = 'City/town/village must be between 2 and 100 characters.';
    } else {
      data.city = city;
    }
  }

  if (!isUpdate || payload.pinCode !== undefined) {
    const pinCode = String(payload.pinCode || '').trim();
    if (!isValidPinCode(pinCode)) {
      errors.pinCode = 'PIN code must be a valid 6-digit code.';
    } else {
      data.pinCode = pinCode;
    }
  }

  if (payload.profileImage !== undefined) {
    if (payload.profileImage === null || payload.profileImage === '') {
      data.profileImage = null;
    } else {
      const { value, error } = validateMediaAsset(payload.profileImage, { kind: 'image' });
      if (error) {
        errors.profileImage = error;
      } else {
        data.profileImage = value;
      }
    }
  }

  if (payload.businessImages !== undefined) {
    if (!Array.isArray(payload.businessImages)) {
      errors.businessImages = 'Business images must be an array.';
    } else if (payload.businessImages.length > MAX_BUSINESS_IMAGES) {
      errors.businessImages = `You can upload up to ${MAX_BUSINESS_IMAGES} business photographs.`;
    } else {
      const normalizedImages = [];
      for (const item of payload.businessImages) {
        const { value, error } = validateMediaAsset(item, { kind: 'image' });
        if (error) {
          errors.businessImages = error;
          break;
        }
        normalizedImages.push(value);
      }
      if (!errors.businessImages) {
        data.businessImages = normalizedImages;
      }
    }
  }

  if (payload.location !== undefined) {
    const { value, error } = validateLocationInput(payload.location);
    if (error) {
      errors.location = error;
    } else if (value) {
      data.location = value;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    data,
  };
}

module.exports = {
  validateProviderPayload,
  validateLocationInput,
};
