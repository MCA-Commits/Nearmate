import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const providerConstants = require('../provider/constants/providerConstants.js');

export const {
  SERVICE_CATEGORIES,
  PRICE_UNITS,
  AVAILABILITY_STATUSES,
  AVAILABILITY_STATUS_VALUES,
  VERIFICATION_STATUSES,
} = providerConstants;

export const RADIUS_OPTIONS_KM = Object.freeze([1, 5, 10, 20]);

export const SORT_OPTIONS = Object.freeze([
  'availability',
  'nearest',
  'price_low',
  'price_high',
  'rating',
]);

export const AVAILABILITY_SORT_RANK = Object.freeze({
  available_now: 0,
  busy: 1,
  temporarily_unavailable: 2,
  offline: 3,
});

export const AVAILABILITY_STALE_HOURS = 24;
export const DEFAULT_DISCOVERY_LIMIT = 20;
export const MAX_DISCOVERY_LIMIT = 50;

export const CITY_COORDINATE_PRESETS = Object.freeze({
  coimbatore: { lat: 11.0168, lng: 76.9558, label: 'Coimbatore' },
  erode: { lat: 11.341, lng: 77.7172, label: 'Erode' },
  salem: { lat: 11.6643, lng: 78.146, label: 'Salem' },
  tiruppur: { lat: 11.1085, lng: 77.3411, label: 'Tiruppur' },
  chennai: { lat: 13.0827, lng: 80.2707, label: 'Chennai' },
  madurai: { lat: 9.9252, lng: 78.1198, label: 'Madurai' },
  trichy: { lat: 10.7905, lng: 78.7047, label: 'Tiruchirappalli' },
  bengaluru: { lat: 12.9716, lng: 77.5946, label: 'Bengaluru' },
});
