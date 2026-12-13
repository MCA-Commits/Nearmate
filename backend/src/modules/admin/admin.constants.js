export const ADMIN_USER_ROLES = Object.freeze(['customer', 'provider', 'admin']);

export const USER_ACCOUNT_STATUSES = Object.freeze(['active', 'blocked']);

export const COMPLAINT_STATUSES = Object.freeze([
  'open',
  'investigating',
  'resolved',
]);

export const INITIAL_CATEGORIES = Object.freeze([
  {
    name: 'Vehicle Services',
    icon: 'vehicle',
    description: 'On-demand bike and car repair, puncture service, and towing.',
    services: ['Bike mechanic', 'Car mechanic', 'Puncture repair', 'Towing'],
  },
  {
    name: 'Plumbing',
    icon: 'plumbing',
    description: 'Pipe, tap, and water tank services for homes and shops.',
    services: ['Pipe repair', 'Tap repair', 'Water tank cleaning'],
  },
  {
    name: 'Electrical',
    icon: 'electrical',
    description: 'Household wiring, fans, and switchboard repairs.',
    services: ['Wiring', 'Fan repair', 'Switchboard repair'],
  },
  {
    name: 'Home Appliances',
    icon: 'appliances',
    description: 'Repair for AC, refrigerator, washing machine, and TV.',
    services: [
      'AC repair',
      'Refrigerator repair',
      'Washing machine repair',
      'TV repair',
    ],
  },
  {
    name: 'Construction',
    icon: 'construction',
    description: 'Carpenters, painters, masons, and welders for local jobs.',
    services: ['Carpenter', 'Painter', 'Mason', 'Welder'],
  },
  {
    name: 'Home Services',
    icon: 'home',
    description: 'Cleaning, laundry, gardening, and pest control.',
    services: ['Cleaning', 'Laundry', 'Gardening', 'Pest control'],
  },
  {
    name: 'Essential Services',
    icon: 'essential',
    description: 'Nearby pharmacy, clinic, and ambulance contacts.',
    services: ['Pharmacy', 'Clinics', 'Ambulance contacts'],
  },
  {
    name: 'Other Services',
    icon: 'other',
    description: 'Courier, movers, and internet technicians.',
    services: ['Courier', 'Movers', 'Internet technicians'],
  },
]);
