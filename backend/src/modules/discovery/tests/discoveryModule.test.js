import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createDiscoveryService } from '../discovery.service.js';
import { parseDiscoveryFilters } from '../discovery.validation.js';
import { haversineDistanceKm, isAvailabilityStale } from '../discovery.utils.js';
import { createDiscoveryController } from '../discovery.controller.js';

function createMockModels({ providers = [], services = [], availabilities = [], reviews = [] }) {
  const matchQuery = (doc, query = {}) => {
    for (const [key, value] of Object.entries(query)) {
      if (key === '$or') {
        const matched = value.some((sub) => matchQuery(doc, sub));
        if (!matched) return false;
        continue;
      }
      const actual = key.split('.').reduce((acc, part) => acc?.[part], doc);
      if (value && typeof value === 'object' && '$in' in value) {
        const set = new Set(value.$in.map(String));
        if (!set.has(String(actual))) return false;
      } else if (value && typeof value === 'object' && '$ne' in value) {
        if (actual === value.$ne) return false;
      } else if (value instanceof RegExp) {
        if (!value.test(String(actual || ''))) return false;
      } else if (String(actual) !== String(value)) {
        return false;
      }
    }
    return true;
  };

  const wrapList = (docs) => ({
    lean: async () => docs,
    then: (resolve, reject) => Promise.resolve(docs).then(resolve, reject),
  });

  return {
    ProviderModel: {
      find: (query = {}) => wrapList(providers.filter((p) => matchQuery(p, query))),
      findById: async (id) => providers.find((p) => String(p._id) === String(id)) || null,
    },
    ServiceModel: {
      find: (query = {}) => wrapList(services.filter((s) => matchQuery(s, query))),
    },
    AvailabilityModel: {
      find: (query = {}) => wrapList(availabilities.filter((a) => matchQuery(a, query))),
      findOne: async (query = {}) => availabilities.find((a) => matchQuery(a, query)) || null,
    },
    ReviewModel: {
      find: (query = {}) => wrapList(reviews.filter((r) => matchQuery(r, query))),
    },
  };
}

const P1_ID = '65a000000000000000000001';
const P2_ID = '65a000000000000000000002';
const P3_ID = '65a000000000000000000003';

const SAMPLE_PROVIDERS = [
  {
    _id: P1_ID,
    userId: '65a000000000000000000101',
    providerType: 'business',
    businessName: 'Sri Murugan Auto Care',
    ownerName: 'Karthik Raja',
    contactNumber: '9876543210',
    whatsappNumber: '9876543210',
    email: 'murugan@example.com',
    address: '42 Avinashi Road, Peelamedu',
    city: 'Coimbatore',
    pinCode: '641004',
    location: { type: 'Point', coordinates: [77.0028, 11.0285], landmark: 'Peelamedu' },
    verification: { status: 'approved' },
  },
  {
    _id: P2_ID,
    userId: '65a000000000000000000102',
    providerType: 'individual',
    businessName: '',
    ownerName: 'Senthil Kumar',
    contactNumber: '9845012345',
    email: 'senthil@example.com',
    address: '18 Cross Cut Road, Gandhipuram',
    city: 'Coimbatore',
    pinCode: '641012',
    location: { type: 'Point', coordinates: [76.9674, 11.0183], landmark: 'Gandhipuram' },
    verification: { status: 'pending' },
  },
  {
    _id: P3_ID,
    userId: '65a000000000000000000103',
    providerType: 'business',
    businessName: 'Erode Express Plumbing',
    ownerName: 'Manoj',
    contactNumber: '9944112233',
    email: 'manoj@example.com',
    address: '10 Perundurai Road',
    city: 'Erode',
    pinCode: '638011',
    location: { type: 'Point', coordinates: [77.7172, 11.341], landmark: 'Bus Stand' },
    verification: { status: 'approved' },
  },
];

const SAMPLE_SERVICES = [
  {
    _id: '65b000000000000000000001',
    providerId: P1_ID,
    serviceName: 'Bike Puncture & Breakdown Fix',
    category: 'Vehicle Services',
    description: 'On-spot puncture and chain adjustment within 5 KM.',
    startingPrice: 250,
    priceUnit: 'per_visit',
    isActive: true,
  },
  {
    _id: '65b000000000000000000002',
    providerId: P2_ID,
    serviceName: 'Pipe Leak & Tap Replacement',
    category: 'Plumbing',
    description: 'Fast bathroom and kitchen plumbing repair.',
    startingPrice: 300,
    priceUnit: 'per_visit',
    isActive: true,
  },
  {
    _id: '65b000000000000000000003',
    providerId: P3_ID,
    serviceName: 'Water Tank Cleaning & Plumbing',
    category: 'Plumbing',
    description: 'Complete overhead tank cleaning.',
    startingPrice: 600,
    priceUnit: 'fixed',
    isActive: true,
  },
  {
    _id: '65b000000000000000000004',
    providerId: P1_ID,
    serviceName: 'Inactive Service Hidden',
    category: 'Vehicle Services',
    description: 'Should not appear in discovery results.',
    startingPrice: 100,
    priceUnit: 'fixed',
    isActive: false,
  },
];

const SAMPLE_AVAILABILITY = [
  {
    providerId: P1_ID,
    status: 'busy',
    workingDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
    openingTime: '09:00',
    closingTime: '20:00',
    coverageRadiusKm: 10,
    lastStatusUpdatedAt: new Date().toISOString(),
  },
  {
    providerId: P2_ID,
    status: 'available_now',
    workingDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
    openingTime: '08:00',
    closingTime: '21:00',
    coverageRadiusKm: 5,
    lastStatusUpdatedAt: new Date().toISOString(),
  },
  {
    providerId: P3_ID,
    status: 'available_now',
    workingDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
    openingTime: '09:00',
    closingTime: '18:00',
    coverageRadiusKm: 20,
    lastStatusUpdatedAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
  },
];

describe('Module 3: Location-Based Service Discovery', () => {
  it('computes Haversine distances and detects stale availability timestamps', () => {
    const dist = haversineDistanceKm(11.0168, 76.9558, 11.0285, 77.0028);
    assert.ok(dist > 4 && dist < 7, `Expected ~5.3 km, got ${dist}`);
    assert.equal(isAvailabilityStale({ lastStatusUpdatedAt: new Date().toISOString() }), false);
    assert.equal(
      isAvailabilityStale({
        lastStatusUpdatedAt: new Date(Date.now() - 30 * 60 * 60 * 1000).toISOString(),
      }),
      true
    );
  });

  it('orders available_now providers first and hides inactive services', async () => {
    const service = createDiscoveryService(
      createMockModels({
        providers: SAMPLE_PROVIDERS,
        services: SAMPLE_SERVICES,
        availabilities: SAMPLE_AVAILABILITY,
      })
    );

    const result = await service.discoverProviders({
      customerCoords: { lat: 11.0168, lng: 76.9558 },
      sortBy: 'availability',
    });

    assert.equal(result.total, 3);
    assert.equal(result.providers[0].providerId, P2_ID);
    assert.equal(result.providers[0].availability.status, 'available_now');
    assert.equal(result.providers[2].providerId, P1_ID);
    assert.equal(result.providers[2].services.length, 1);
    assert.equal(result.providers[2].services[0].serviceName, 'Bike Puncture & Breakdown Fix');
  });

  it('filters by GPS radius, city, category, price range, and verifiedOnly', async () => {
    const service = createDiscoveryService(
      createMockModels({
        providers: SAMPLE_PROVIDERS,
        services: SAMPLE_SERVICES,
        availabilities: SAMPLE_AVAILABILITY,
      })
    );

    const within10Km = await service.discoverProviders({
      customerCoords: { lat: 11.0168, lng: 76.9558 },
      radiusKm: 10,
    });
    assert.equal(within10Km.total, 2);
    assert.ok(within10Km.providers.every((p) => p.distanceKm <= 10));

    const erodePlumbers = await service.discoverProviders({
      city: 'Erode',
      category: 'Plumbing',
      verifiedOnly: true,
    });
    assert.equal(erodePlumbers.total, 1);
    assert.equal(erodePlumbers.providers[0].providerId, P3_ID);
    assert.equal(erodePlumbers.providers[0].availability.isStale, true);

    const affordableServices = await service.discoverServices({
      category: 'Plumbing',
      maxPrice: 350,
      sortBy: 'price_low',
    });
    assert.equal(affordableServices.total, 1);
    assert.equal(affordableServices.services[0].serviceName, 'Pipe Leak & Tap Replacement');
  });

  it('returns category counts, single provider details, and validates bad query filters', async () => {
    const service = createDiscoveryService(
      createMockModels({
        providers: SAMPLE_PROVIDERS,
        services: SAMPLE_SERVICES,
        availabilities: SAMPLE_AVAILABILITY,
        reviews: [{ providerId: P1_ID, rating: 5 }, { providerId: P1_ID, rating: 4 }],
      })
    );

    const categories = await service.getDiscoveryCategories();
    const plumbing = categories.find((c) => c.name === 'Plumbing');
    assert.equal(plumbing.activeServiceCount, 2);
    assert.equal(plumbing.providerCount, 2);

    const details = await service.getProviderDetails(P1_ID, { lat: 11.0168, lng: 76.9558 });
    assert.equal(details.rating, 4.5);
    assert.equal(details.reviewCount, 2);
    assert.ok(details.distanceKm > 0);

    assert.throws(() => parseDiscoveryFilters({ radiusKm: '999' }), /radiusKm/);
    assert.throws(() => parseDiscoveryFilters({ minPrice: '500', maxPrice: '100' }), /maxPrice/);

    const controller = createDiscoveryController(service);
    let capturedBody = null;
    const res = {
      statusCode: 200,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(payload) {
        capturedBody = payload;
        return this;
      },
    };
    await controller.discoverProviders({ query: { city: 'Coimbatore' } }, res, (err) => {
      if (err) throw err;
    });
    assert.equal(res.statusCode, 200);
    assert.equal(capturedBody.success, true);
    assert.equal(capturedBody.data.total, 2);
  });
});
