import { getEnv } from '../../../config/env.js';

/**
 * Integration Service for Module 4.
 * Connects to Module 1 (Auth/Customer), Module 2 (Provider/Service), and Module 3 (Discovery)
 * via their HTTP APIs when configured, or falls back to a documented development adapter
 * so Module 4 can be developed and tested independently.
 */

const DEV_SERVICES_CATALOG = [
  {
    id: 'srv-mech-01',
    name: 'Bike Breakdown & Puncture Repair',
    category: 'Vehicle Services',
    startingPrice: 250,
    estimatedDuration: '30–45 mins',
    providerId: 'prov-101',
  },
  {
    id: 'srv-mech-02',
    name: 'Car Jumpstart & Engine Diagnostics',
    category: 'Vehicle Services',
    startingPrice: 550,
    estimatedDuration: '45–60 mins',
    providerId: 'prov-101',
  },
  {
    id: 'srv-plumb-01',
    name: 'Pipe Leak & Tap Repair',
    category: 'Plumbing',
    startingPrice: 300,
    estimatedDuration: '40 mins',
    providerId: 'prov-102',
  },
  {
    id: 'srv-elec-01',
    name: 'Switchboard & Wiring Fault Fix',
    category: 'Electrical',
    startingPrice: 350,
    estimatedDuration: '45 mins',
    providerId: 'prov-103',
  },
  {
    id: 'srv-appl-01',
    name: 'AC Gas Refill & Cooling Service',
    category: 'Home Appliances',
    startingPrice: 799,
    estimatedDuration: '60–90 mins',
    providerId: 'prov-104',
  },
];

const DEV_PROVIDERS_CATALOG = [
  {
    id: 'prov-101',
    businessName: 'Sri Murugan Auto & Bike Care',
    ownerName: 'Karthik Rajan',
    category: 'Vehicle Services',
    phone: '+919876543210',
    whatsapp: '919876543210',
    rating: 4.8,
    reviewCount: 42,
    availability: 'Available now',
    verified: true,
    distanceKm: 1.4,
    address: '42 Avinashi Road, Peelamedu, Coimbatore',
    services: ['srv-mech-01', 'srv-mech-02'],
  },
  {
    id: 'prov-102',
    businessName: 'QuickFix Plumbing Solutions',
    ownerName: 'Senthil Kumar',
    category: 'Plumbing',
    phone: '+919845012345',
    whatsapp: '919845012345',
    rating: 4.6,
    reviewCount: 28,
    availability: 'Available now',
    verified: true,
    distanceKm: 2.1,
    address: '18 Cross Cut Road, Gandhipuram, Coimbatore',
    services: ['srv-plumb-01'],
  },
  {
    id: 'prov-103',
    businessName: 'VoltCare Electricals',
    ownerName: 'Arjun Prakash',
    category: 'Electrical',
    phone: '+919789056789',
    whatsapp: '919789056789',
    rating: 4.7,
    reviewCount: 35,
    availability: 'Available now',
    verified: true,
    distanceKm: 2.8,
    address: '9 DB Road, RS Puram, Coimbatore',
    services: ['srv-elec-01'],
  },
  {
    id: 'prov-104',
    businessName: 'CoolBreeze Home Appliances',
    ownerName: 'Manoj Selvam',
    category: 'Home Appliances',
    phone: '+919944112233',
    whatsapp: '919944112233',
    rating: 4.5,
    reviewCount: 19,
    availability: 'Busy',
    verified: true,
    distanceKm: 4.2,
    address: '105 Trichy Road, Singanallur, Coimbatore',
    services: ['srv-appl-01'],
  },
];

export async function getServicesAndProviders() {
  const { MODULE_2_API_URL } = getEnv();
  if (MODULE_2_API_URL) {
    try {
      const [srvRes, provRes] = await Promise.all([
        fetch(`${MODULE_2_API_URL}/api/services`),
        fetch(`${MODULE_2_API_URL}/api/providers`),
      ]);
      if (srvRes.ok && provRes.ok) {
        const srvJson = await srvRes.json();
        const provJson = await provRes.json();
        return {
          services: srvJson.data || srvJson,
          providers: provJson.data || provJson,
          source: 'module-2-api',
        };
      }
    } catch (err) {
      console.warn('[Integration] Module 2 API unreachable, falling back to dev adapter:', err.message);
    }
  }

  return {
    services: DEV_SERVICES_CATALOG,
    providers: DEV_PROVIDERS_CATALOG,
    source: 'dev-adapter',
  };
}

/**
 * Queries Module 3 Discovery API for eligible nearby providers for Emergency Broadcast.
 */
export async function findEligibleNearbyProviders({ serviceCategory, coordinates, radiusKm = 10 }) {
  const { MODULE_3_API_URL } = getEnv();
  if (MODULE_3_API_URL) {
    try {
      const params = new URLSearchParams({
        category: serviceCategory || '',
        lat: coordinates?.lat ?? '',
        lng: coordinates?.lng ?? '',
        radius: String(radiusKm),
        availability: 'Available now',
      });
      const res = await fetch(`${MODULE_3_API_URL}/api/discovery/nearby?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        return json.data || json;
      }
    } catch (err) {
      console.warn('[Integration] Module 3 API unreachable, falling back to dev adapter:', err.message);
    }
  }

  // Dev adapter: filter available providers (matching category if specified, else all available)
  const matching = DEV_PROVIDERS_CATALOG.filter((p) => {
    const isAvailable = p.availability === 'Available now';
    if (!serviceCategory) return isAvailable;
    return isAvailable && p.category.toLowerCase() === serviceCategory.toLowerCase();
  });

  return matching.length > 0 ? matching : DEV_PROVIDERS_CATALOG.filter((p) => p.availability === 'Available now');
}

/**
 * Syncs recalculated average provider rating back to Module 2.
 */
export async function syncProviderRatingToModule2({ providerId, averageRating, totalReviews }) {
  const { MODULE_2_API_URL } = getEnv();
  if (!MODULE_2_API_URL) {
    return { synced: false, mode: 'dev-adapter', providerId, averageRating, totalReviews };
  }

  try {
    const res = await fetch(`${MODULE_2_API_URL}/api/providers/${providerId}/rating`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ averageRating, totalReviews }),
    });
    return { synced: res.ok, mode: 'module-2-api', status: res.status };
  } catch (err) {
    console.warn('[Integration] Failed to sync rating to Module 2:', err.message);
    return { synced: false, mode: 'module-2-api', error: err.message };
  }
}
