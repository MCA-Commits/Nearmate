const {
  SERVICE_CATEGORIES,
  PRICE_UNITS,
  MAX_SERVICE_IMAGES,
} = require('../constants/providerConstants');
const { validateMediaAsset } = require('./validationHelpers');

function validateServicePayload(payload = {}, { isUpdate = false } = {}) {
  const errors = {};
  const data = {};

  if (!isUpdate || payload.serviceName !== undefined) {
    const name = String(payload.serviceName || '').trim();
    if (name.length < 3 || name.length > 120) {
      errors.serviceName = 'Service name must be between 3 and 120 characters.';
    } else {
      data.serviceName = name;
    }
  }

  if (!isUpdate || payload.category !== undefined) {
    const category = String(payload.category || '').trim();
    if (!SERVICE_CATEGORIES.includes(category)) {
      errors.category = `Category must be one of: ${SERVICE_CATEGORIES.join(', ')}.`;
    } else {
      data.category = category;
    }
  }

  if (!isUpdate || payload.description !== undefined) {
    const description = String(payload.description || '').trim();
    if (description.length < 10 || description.length > 1500) {
      errors.description = 'Description must be between 10 and 1500 characters.';
    } else {
      data.description = description;
    }
  }

  if (!isUpdate || payload.startingPrice !== undefined) {
    const price = Number(payload.startingPrice);
    if (payload.startingPrice === '' || payload.startingPrice === null || Number.isNaN(price) || price < 0) {
      errors.startingPrice = 'Starting price must be a non-negative number.';
    } else {
      data.startingPrice = Math.round(price * 100) / 100;
    }
  }

  if (payload.priceUnit !== undefined) {
    const unit = String(payload.priceUnit).trim();
    if (!PRICE_UNITS.includes(unit)) {
      errors.priceUnit = `Price unit must be one of: ${PRICE_UNITS.join(', ')}.`;
    } else {
      data.priceUnit = unit;
    }
  } else if (!isUpdate) {
    data.priceUnit = 'per_visit';
  }

  if (payload.isActive !== undefined) {
    if (typeof payload.isActive !== 'boolean') {
      errors.isActive = 'Active status (isActive) must be a boolean.';
    } else {
      data.isActive = payload.isActive;
    }
  } else if (!isUpdate) {
    data.isActive = true;
  }

  if (payload.images !== undefined) {
    if (!Array.isArray(payload.images)) {
      errors.images = 'Service images must be an array.';
    } else if (payload.images.length > MAX_SERVICE_IMAGES) {
      errors.images = `You can attach up to ${MAX_SERVICE_IMAGES} service images.`;
    } else {
      const normalizedImages = [];
      for (const item of payload.images) {
        const { value, error } = validateMediaAsset(item, { kind: 'image' });
        if (error) {
          errors.images = error;
          break;
        }
        normalizedImages.push(value);
      }
      if (!errors.images) {
        data.images = normalizedImages;
      }
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    data,
  };
}

function validateServiceStatusPayload(payload = {}) {
  const errors = {};
  if (typeof payload.isActive !== 'boolean') {
    errors.isActive = 'isActive must be provided as a boolean.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
    data: { isActive: payload.isActive },
  };
}

module.exports = {
  validateServicePayload,
  validateServiceStatusPayload,
};
