export const DISCOVERY_CATEGORIES = [
  'Vehicle Services',
  'Plumbing',
  'Electrical',
  'Home Appliances',
  'Construction',
  'Home Services',
  'Essential Services',
  'Other Services',
];

export const RADIUS_OPTIONS = [
  { value: 'all', label: 'Any Distance' },
  { value: '1', label: '1 KM' },
  { value: '5', label: '5 KM' },
  { value: '10', label: '10 KM' },
  { value: '20', label: '20 KM' },
];

export const SORT_OPTIONS = [
  { value: 'availability', label: 'Available First' },
  { value: 'nearest', label: 'Nearest Provider' },
  { value: 'price_low', label: 'Price: Low to High' },
  { value: 'price_high', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
];

export const AVAILABILITY_FILTER_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'available_now', label: 'Available Now' },
  { value: 'busy', label: 'Busy' },
  { value: 'offline', label: 'Offline' },
];

export const AVAILABILITY_META = {
  available_now: {
    label: 'Available Now',
    badgeClass: 'bg-success/10 text-success border border-success/20',
    dotClass: 'bg-success',
  },
  busy: {
    label: 'Busy',
    badgeClass: 'bg-warning/10 text-warning border border-warning/20',
    dotClass: 'bg-warning',
  },
  temporarily_unavailable: {
    label: 'Temporarily Unavailable',
    badgeClass: 'bg-danger/10 text-danger border border-danger/20',
    dotClass: 'bg-danger',
  },
  offline: {
    label: 'Offline',
    badgeClass: 'bg-background text-text-secondary border border-border',
    dotClass: 'bg-text-secondary',
  },
};

export const PRICE_UNIT_LABELS = {
  per_visit: 'per visit',
  per_hour: 'per hour',
  per_day: 'per day',
  per_job: 'per job',
  fixed: 'fixed',
  starting_from: 'starting',
};

export const QUICK_CITY_PRESETS = [
  'Coimbatore',
  'Erode',
  'Salem',
  'Tiruppur',
  'Chennai',
  'Madurai',
];
