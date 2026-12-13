import {
  AVAILABILITY_STATUS_VALUES,
  DEFAULT_DISCOVERY_LIMIT,
  MAX_DISCOVERY_LIMIT,
  RADIUS_OPTIONS_KM,
  SERVICE_CATEGORIES,
  SORT_OPTIONS,
} from './discovery.constants.js';

function createValidationError(message, errors = []) {
  const err = new Error(message);
  err.statusCode = 400;
  err.errors = errors;
  return err;
}

export function isValidObjectIdString(value = '') {
  return /^[a-fA-F0-9]{24}$/.test(String(value).trim());
}

/**
 * Normalizes and validates discovery search query parameters.
 */
export function parseDiscoveryFilters(query = {}) {
  const errors = [];

  const q = String(query.q || query.search || '').trim().slice(0, 100);
  const category = String(query.category || '').trim();
  if (category && category !== 'all' && !SERVICE_CATEGORIES.includes(category)) {
    errors.push({
      field: 'category',
      message: `Category must be one of: ${SERVICE_CATEGORIES.join(', ')}.`,
    });
  }

  const city = String(query.city || '').trim().slice(0, 100);
  const pinCode = String(query.pinCode || '').trim();
  if (pinCode && !/^\d{3,6}$/.test(pinCode)) {
    errors.push({
      field: 'pinCode',
      message: 'PIN code filter must contain 3 to 6 digits.',
    });
  }

  let customerCoords = null;
  const hasLat = query.lat !== undefined && query.lat !== '';
  const hasLng = query.lng !== undefined && query.lng !== '';
  if (hasLat || hasLng) {
    const lat = Number(query.lat);
    const lng = Number(query.lng);
    if (
      !hasLat ||
      !hasLng ||
      Number.isNaN(lat) ||
      Number.isNaN(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      errors.push({
        field: 'location',
        message: 'Both lat (-90..90) and lng (-180..180) must be valid numbers.',
      });
    } else {
      customerCoords = { lat, lng };
    }
  }

  let radiusKm = null;
  if (
    query.radiusKm !== undefined &&
    query.radiusKm !== '' &&
    query.radiusKm !== 'all'
  ) {
    const parsedRadius = Number(query.radiusKm);
    if (
      Number.isNaN(parsedRadius) ||
      parsedRadius <= 0 ||
      parsedRadius > 100
    ) {
      errors.push({
        field: 'radiusKm',
        message: `radiusKm must be between 1 and 100 (recommended: ${RADIUS_OPTIONS_KM.join(', ')}).`,
      });
    } else {
      radiusKm = parsedRadius;
    }
  }

  const availability = String(query.availability || '').trim();
  if (
    availability &&
    availability !== 'all' &&
    availability !== 'available_first' &&
    !AVAILABILITY_STATUS_VALUES.includes(availability)
  ) {
    errors.push({
      field: 'availability',
      message: `Availability must be all, available_first, or one of: ${AVAILABILITY_STATUS_VALUES.join(', ')}.`,
    });
  }

  let minPrice = null;
  if (query.minPrice !== undefined && query.minPrice !== '') {
    minPrice = Number(query.minPrice);
    if (Number.isNaN(minPrice) || minPrice < 0) {
      errors.push({ field: 'minPrice', message: 'minPrice must be >= 0.' });
    }
  }

  let maxPrice = null;
  if (query.maxPrice !== undefined && query.maxPrice !== '') {
    maxPrice = Number(query.maxPrice);
    if (Number.isNaN(maxPrice) || maxPrice < 0) {
      errors.push({ field: 'maxPrice', message: 'maxPrice must be >= 0.' });
    }
  }

  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    errors.push({
      field: 'maxPrice',
      message: 'maxPrice must be greater than or equal to minPrice.',
    });
  }

  let minRating = null;
  if (query.minRating !== undefined && query.minRating !== '') {
    minRating = Number(query.minRating);
    if (Number.isNaN(minRating) || minRating < 0 || minRating > 5) {
      errors.push({
        field: 'minRating',
        message: 'minRating must be between 0 and 5.',
      });
    }
  }

  const verifiedOnly =
    String(query.verifiedOnly || '').toLowerCase() === 'true';

  const sortBy = String(query.sortBy || 'availability').trim();
  if (sortBy && !SORT_OPTIONS.includes(sortBy)) {
    errors.push({
      field: 'sortBy',
      message: `sortBy must be one of: ${SORT_OPTIONS.join(', ')}.`,
    });
  }

  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const requestedLimit = parseInt(query.limit, 10) || DEFAULT_DISCOVERY_LIMIT;
  const limit = Math.min(Math.max(1, requestedLimit), MAX_DISCOVERY_LIMIT);

  if (errors.length > 0) {
    throw createValidationError(errors[0].message, errors);
  }

  return {
    q,
    category: category === 'all' ? '' : category,
    city,
    pinCode,
    customerCoords,
    radiusKm,
    availability: availability === 'all' ? '' : availability,
    minPrice,
    maxPrice,
    minRating,
    verifiedOnly,
    sortBy: sortBy || 'availability',
    page,
    limit,
  };
}
