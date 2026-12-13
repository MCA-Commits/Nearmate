import { createRequire } from 'node:module';
import {
  AVAILABILITY_SORT_RANK,
  AVAILABILITY_STALE_HOURS,
  CITY_COORDINATE_PRESETS,
} from './discovery.constants.js';

const require = createRequire(import.meta.url);
const { toPublicProviderDTO } = require('../provider/models/Provider.js');

const EARTH_RADIUS_KM = 6371;

function toRadians(deg) {
  return (deg * Math.PI) / 180;
}

/**
 * Calculates great-circle distance in kilometers between two lat/lng points.
 */
export function haversineDistanceKm(lat1, lng1, lat2, lng2) {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_KM * c * 100) / 100;
}

/**
 * Extracts { lat, lng } from GeoJSON Point coordinates [lng, lat].
 */
export function extractProviderCoordinates(provider) {
  const coords = provider?.location?.coordinates;
  if (!Array.isArray(coords) || coords.length !== 2) {
    return null;
  }
  const [lng, lat] = coords.map(Number);
  if (
    Number.isNaN(lat) ||
    Number.isNaN(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return null;
  }
  return { lat, lng };
}

/**
 * Checks whether availability status is older than the configured freshness threshold.
 */
export function isAvailabilityStale(availability, now = Date.now()) {
  if (!availability?.lastStatusUpdatedAt) {
    return true;
  }
  const updatedMs = new Date(availability.lastStatusUpdatedAt).getTime();
  if (Number.isNaN(updatedMs)) {
    return true;
  }
  const ageHours = (now - updatedMs) / (1000 * 60 * 60);
  return ageHours > AVAILABILITY_STALE_HOURS;
}

export function escapeRegex(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Resolves fallback preset coordinates for known cities when GPS is unavailable.
 */
export function resolveCityPresetCoordinates(city = '') {
  const key = String(city).trim().toLowerCase();
  if (!key) return null;
  if (CITY_COORDINATE_PRESETS[key]) {
    return CITY_COORDINATE_PRESETS[key];
  }
  const matchedKey = Object.keys(CITY_COORDINATE_PRESETS).find((preset) =>
    key.includes(preset)
  );
  return matchedKey ? CITY_COORDINATE_PRESETS[matchedKey] : null;
}

export function formatAvailabilitySummary(availabilityDoc) {
  if (!availabilityDoc) {
    return {
      status: 'offline',
      workingDays: [],
      openingTime: '09:00',
      closingTime: '18:00',
      coverageRadiusKm: 5,
      temporaryUnavailability: { isEnabled: false, reason: '' },
      lastStatusUpdatedAt: null,
      isStale: true,
    };
  }

  const plain =
    typeof availabilityDoc.toObject === 'function'
      ? availabilityDoc.toObject()
      : availabilityDoc;

  const isTempDisabled = Boolean(plain.temporaryUnavailability?.isEnabled);
  const effectiveStatus = isTempDisabled
    ? 'temporarily_unavailable'
    : plain.status || 'offline';

  return {
    status: effectiveStatus,
    workingDays: Array.isArray(plain.workingDays) ? plain.workingDays : [],
    openingTime: plain.openingTime || '09:00',
    closingTime: plain.closingTime || '18:00',
    coverageRadiusKm: plain.coverageRadiusKm ?? 5,
    temporaryUnavailability: {
      isEnabled: isTempDisabled,
      reason: plain.temporaryUnavailability?.reason || '',
      startDate: plain.temporaryUnavailability?.startDate || null,
      endDate: plain.temporaryUnavailability?.endDate || null,
    },
    lastStatusUpdatedAt: plain.lastStatusUpdatedAt || null,
    isStale: isAvailabilityStale(plain),
  };
}

export function formatServiceItem(serviceDoc) {
  const plain =
    typeof serviceDoc.toObject === 'function'
      ? serviceDoc.toObject()
      : serviceDoc;

  return {
    _id: String(plain._id),
    providerId: String(plain.providerId),
    serviceName: plain.serviceName,
    category: plain.category,
    description: plain.description || '',
    startingPrice: Number(plain.startingPrice ?? 0),
    priceUnit: plain.priceUnit || 'per_visit',
    images: Array.isArray(plain.images) ? plain.images : [],
    isActive: plain.isActive !== false,
    updatedAt: plain.updatedAt || null,
  };
}

/**
 * Formats a provider record with active services, live availability, and distance.
 */
export function formatProviderDiscoveryCard({
  provider,
  services = [],
  availability = null,
  customerCoords = null,
  ratingSummary = { rating: 0, reviewCount: 0 },
  includeWeeklySchedule = false,
}) {
  const publicDto = toPublicProviderDTO(provider);
  const coordinates = extractProviderCoordinates(provider);
  const distanceKm =
    customerCoords && coordinates
      ? haversineDistanceKm(
          customerCoords.lat,
          customerCoords.lng,
          coordinates.lat,
          coordinates.lng
        )
      : null;

  const formattedServices = services.map(formatServiceItem);
  const prices = formattedServices
    .map((s) => Number(s.startingPrice))
    .filter((n) => !Number.isNaN(n) && n >= 0);
  const startingPrice = prices.length > 0 ? Math.min(...prices) : null;

  const formattedAvailability = formatAvailabilitySummary(availability);
  if (includeWeeklySchedule && availability) {
    const plainAvail =
      typeof availability.toObject === 'function'
        ? availability.toObject()
        : availability;
    formattedAvailability.weeklySchedule = Array.isArray(
      plainAvail.weeklySchedule
    )
      ? plainAvail.weeklySchedule
      : [];
  }

  return {
    ...publicDto,
    _id: String(publicDto._id),
    providerId: String(publicDto.providerId),
    userId: String(publicDto.userId),
    coordinates,
    distanceKm,
    availability: formattedAvailability,
    services: formattedServices,
    serviceCount: formattedServices.length,
    categories: [...new Set(formattedServices.map((s) => s.category))],
    startingPrice,
    rating: Number(ratingSummary?.rating ?? 0),
    reviewCount: Number(ratingSummary?.reviewCount ?? 0),
  };
}

export function getAvailabilityRank(status) {
  return AVAILABILITY_SORT_RANK[status] ?? 99;
}
