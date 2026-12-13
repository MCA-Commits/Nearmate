import { createRequire } from 'node:module';
import mongoose from 'mongoose';
import {
  SERVICE_CATEGORIES,
  VERIFICATION_STATUSES,
} from './discovery.constants.js';
import {
  escapeRegex,
  formatProviderDiscoveryCard,
  formatServiceItem,
  getAvailabilityRank,
  resolveCityPresetCoordinates,
} from './discovery.utils.js';
import { isValidObjectIdString } from './discovery.validation.js';

const require = createRequire(import.meta.url);
const {
  createProviderModel,
  createServiceModel,
  createAvailabilityModel,
} = require('../provider/index.js');

function createHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function getDefaultModels() {
  return {
    ProviderModel: createProviderModel(mongoose),
    ServiceModel: createServiceModel(mongoose),
    AvailabilityModel: createAvailabilityModel(mongoose),
    ReviewModel: mongoose.models?.Review || null,
  };
}

function buildProviderDbQuery({ city, pinCode, verifiedOnly }) {
  const query = {};
  if (city) {
    const cityRegex = new RegExp(escapeRegex(city), 'i');
    query.$or = [
      { city: cityRegex },
      { address: cityRegex },
      { 'location.landmark': cityRegex },
    ];
  }
  if (pinCode) {
    query.pinCode = new RegExp(`^${escapeRegex(pinCode)}`);
  }
  if (verifiedOnly) {
    query['verification.status'] = VERIFICATION_STATUSES.APPROVED;
  }
  return query;
}

function matchesKeyword(text, qLower) {
  return String(text || '').toLowerCase().includes(qLower);
}

function serviceMatchesFilters(service, { category, minPrice, maxPrice }) {
  if (category && service.category !== category) {
    return false;
  }
  const price = Number(service.startingPrice ?? 0);
  if (minPrice !== null && price < minPrice) {
    return false;
  }
  if (maxPrice !== null && price > maxPrice) {
    return false;
  }
  return true;
}

function compareCards(a, b, sortBy) {
  const rankDiff =
    getAvailabilityRank(a.availability?.status) -
    getAvailabilityRank(b.availability?.status);

  const distA = a.distanceKm ?? Number.POSITIVE_INFINITY;
  const distB = b.distanceKm ?? Number.POSITIVE_INFINITY;
  const priceA = a.startingPrice ?? Number.POSITIVE_INFINITY;
  const priceB = b.startingPrice ?? Number.POSITIVE_INFINITY;

  switch (sortBy) {
    case 'nearest': {
      if (distA !== distB) return distA - distB;
      if (rankDiff !== 0) return rankDiff;
      return b.rating - a.rating;
    }
    case 'price_low': {
      if (priceA !== priceB) return priceA - priceB;
      if (rankDiff !== 0) return rankDiff;
      return distA - distB;
    }
    case 'price_high': {
      const highA = a.startingPrice ?? -1;
      const highB = b.startingPrice ?? -1;
      if (highA !== highB) return highB - highA;
      if (rankDiff !== 0) return rankDiff;
      return distA - distB;
    }
    case 'rating': {
      if (b.rating !== a.rating) return b.rating - a.rating;
      if (rankDiff !== 0) return rankDiff;
      return distA - distB;
    }
    case 'availability':
    default: {
      if (rankDiff !== 0) return rankDiff;
      if (distA !== distB) return distA - distB;
      if (b.rating !== a.rating) return b.rating - a.rating;
      return priceA - priceB;
    }
  }
}

/**
 * Creates Module 3 Discovery Service using shared Module 2 Mongoose models.
 */
export function createDiscoveryService(injectedModels = null) {
  function resolveModels() {
    return injectedModels || getDefaultModels();
  }

  async function loadRatingsByProvider(ReviewModel, providerIds) {
    const ratingMap = new Map();
    if (!ReviewModel || providerIds.length === 0) {
      return ratingMap;
    }

    try {
      const reviews = await ReviewModel.find({
        providerId: { $in: providerIds },
      }).lean();

      const buckets = new Map();
      for (const rev of reviews) {
        const key = String(rev.providerId);
        const entry = buckets.get(key) || { sum: 0, count: 0 };
        entry.sum += Number(rev.rating || 0);
        entry.count += 1;
        buckets.set(key, entry);
      }

      for (const [key, entry] of buckets.entries()) {
        ratingMap.set(key, {
          rating: Math.round((entry.sum / entry.count) * 10) / 10,
          reviewCount: entry.count,
        });
      }
    } catch {
      // Optional cross-module review aggregation; fall back safely if Review schema differs
    }

    return ratingMap;
  }

  return {
    async getDiscoveryCategories() {
      const { ServiceModel } = resolveModels();
      const activeServices = await ServiceModel.find({
        isActive: { $ne: false },
      }).lean();

      const countMap = new Map();
      const providerSetMap = new Map();

      for (const srv of activeServices) {
        const cat = srv.category;
        countMap.set(cat, (countMap.get(cat) || 0) + 1);
        const set = providerSetMap.get(cat) || new Set();
        set.add(String(srv.providerId));
        providerSetMap.set(cat, set);
      }

      return SERVICE_CATEGORIES.map((name, index) => ({
        order: index + 1,
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        name,
        activeServiceCount: countMap.get(name) || 0,
        providerCount: providerSetMap.get(name)?.size || 0,
      }));
    },

    async discoverProviders(filters = {}) {
      const { ProviderModel, ServiceModel, AvailabilityModel, ReviewModel } =
        resolveModels();

      const {
        q = '',
        category = '',
        city = '',
        pinCode = '',
        customerCoords = null,
        radiusKm = null,
        availability = '',
        minPrice = null,
        maxPrice = null,
        minRating = null,
        verifiedOnly = false,
        sortBy = 'availability',
        page = 1,
        limit = 20,
      } = filters;

      const effectiveCoords =
        customerCoords || (city ? resolveCityPresetCoordinates(city) : null);

      const providerDbQuery = buildProviderDbQuery({
        city,
        pinCode,
        verifiedOnly,
      });

      const providers = await ProviderModel.find(providerDbQuery);
      if (providers.length === 0) {
        return {
          providers: [],
          total: 0,
          page,
          limit,
          totalPages: 0,
          searchCenter: effectiveCoords || null,
        };
      }

      const providerIds = providers.map((p) => p._id);

      const [activeServices, availabilities, ratingMap] = await Promise.all([
        ServiceModel.find({
          providerId: { $in: providerIds },
          isActive: { $ne: false },
        }),
        AvailabilityModel.find({
          providerId: { $in: providerIds },
        }),
        loadRatingsByProvider(ReviewModel, providerIds),
      ]);

      const servicesByProvider = new Map();
      for (const srv of activeServices) {
        const key = String(srv.providerId);
        const list = servicesByProvider.get(key) || [];
        list.push(srv);
        servicesByProvider.set(key, list);
      }

      const availabilityByProvider = new Map();
      for (const avail of availabilities) {
        availabilityByProvider.set(String(avail.providerId), avail);
      }

      const hasServiceFilter = Boolean(
        category || minPrice !== null || maxPrice !== null
      );
      const qLower = q.toLowerCase();

      const cards = [];
      for (const provider of providers) {
        const pid = String(provider._id);
        const allProviderServices = servicesByProvider.get(pid) || [];

        const filteredServices = allProviderServices.filter((srv) =>
          serviceMatchesFilters(srv, { category, minPrice, maxPrice })
        );

        if (hasServiceFilter && filteredServices.length === 0) {
          continue;
        }

        if (qLower) {
          const providerTextMatches =
            matchesKeyword(provider.businessName, qLower) ||
            matchesKeyword(provider.ownerName, qLower) ||
            matchesKeyword(provider.businessDescription, qLower) ||
            matchesKeyword(provider.city, qLower) ||
            matchesKeyword(provider.address, qLower) ||
            matchesKeyword(provider.pinCode, qLower);

          const matchingServices = filteredServices.filter(
            (srv) =>
              matchesKeyword(srv.serviceName, qLower) ||
              matchesKeyword(srv.category, qLower) ||
              matchesKeyword(srv.description, qLower)
          );

          if (!providerTextMatches && matchingServices.length === 0) {
            continue;
          }
        }

        const availDoc = availabilityByProvider.get(pid) || null;
        const ratingSummary = ratingMap.get(pid) || {
          rating: 0,
          reviewCount: 0,
        };

        const card = formatProviderDiscoveryCard({
          provider,
          services: filteredServices,
          availability: availDoc,
          customerCoords: effectiveCoords,
          ratingSummary,
        });

        if (
          availability &&
          availability !== 'available_first' &&
          card.availability.status !== availability
        ) {
          continue;
        }

        if (minRating !== null && card.rating < minRating) {
          continue;
        }

        if (radiusKm !== null && effectiveCoords) {
          if (card.distanceKm !== null && card.distanceKm > radiusKm) {
            continue;
          }
          // If customer explicitly used GPS coords + radius without city/PIN, keep pinned providers in radius
          if (card.distanceKm === null && customerCoords && !city && !pinCode) {
            continue;
          }
        }

        cards.push(card);
      }

      cards.sort((a, b) => compareCards(a, b, sortBy));

      const total = cards.length;
      const totalPages = total === 0 ? 0 : Math.ceil(total / limit);
      const start = (page - 1) * limit;
      const paginated = cards.slice(start, start + limit);

      return {
        providers: paginated,
        total,
        page,
        limit,
        totalPages,
        searchCenter: effectiveCoords || null,
      };
    },

    async discoverServices(filters = {}) {
      const result = await this.discoverProviders({
        ...filters,
        page: 1,
        limit: 100,
      });

      const qLower = (filters.q || '').toLowerCase();
      const serviceItems = [];

      for (const provider of result.providers) {
        for (const srv of provider.services) {
          if (filters.category && srv.category !== filters.category) continue;
          if (
            filters.minPrice !== null &&
            filters.minPrice !== undefined &&
            srv.startingPrice < filters.minPrice
          ) {
            continue;
          }
          if (
            filters.maxPrice !== null &&
            filters.maxPrice !== undefined &&
            srv.startingPrice > filters.maxPrice
          ) {
            continue;
          }
          if (qLower) {
            const matchesSrv =
              matchesKeyword(srv.serviceName, qLower) ||
              matchesKeyword(srv.category, qLower) ||
              matchesKeyword(srv.description, qLower) ||
              matchesKeyword(provider.businessName, qLower) ||
              matchesKeyword(provider.ownerName, qLower) ||
              matchesKeyword(provider.city, qLower);
            if (!matchesSrv) continue;
          }

          serviceItems.push({
            ...srv,
            provider: {
              providerId: provider.providerId,
              businessName: provider.businessName,
              ownerName: provider.ownerName,
              providerType: provider.providerType,
              contactNumber: provider.contactNumber,
              whatsappNumber: provider.whatsappNumber,
              city: provider.city,
              pinCode: provider.pinCode,
              address: provider.address,
              coordinates: provider.coordinates,
              distanceKm: provider.distanceKm,
              isVerified: provider.isVerified,
              availability: provider.availability,
              rating: provider.rating,
              reviewCount: provider.reviewCount,
              profileImage: provider.profileImage,
            },
          });
        }
      }

      serviceItems.sort((a, b) => {
        if (filters.sortBy === 'price_low') {
          return a.startingPrice - b.startingPrice;
        }
        if (filters.sortBy === 'price_high') {
          return b.startingPrice - a.startingPrice;
        }
        if (filters.sortBy === 'nearest') {
          const da = a.provider.distanceKm ?? Number.POSITIVE_INFINITY;
          const db = b.provider.distanceKm ?? Number.POSITIVE_INFINITY;
          return da - db;
        }
        const rankDiff =
          getAvailabilityRank(a.provider.availability?.status) -
          getAvailabilityRank(b.provider.availability?.status);
        if (rankDiff !== 0) return rankDiff;
        return a.startingPrice - b.startingPrice;
      });

      const page = filters.page || 1;
      const limit = filters.limit || 20;
      const total = serviceItems.length;
      const start = (page - 1) * limit;

      return {
        services: serviceItems.slice(start, start + limit),
        total,
        page,
        limit,
        totalPages: total === 0 ? 0 : Math.ceil(total / limit),
        searchCenter: result.searchCenter,
      };
    },

    async getProviderDetails(providerId, { lat = null, lng = null } = {}) {
      if (!isValidObjectIdString(providerId)) {
        throw createHttpError(400, 'Invalid provider ID format.');
      }

      const { ProviderModel, ServiceModel, AvailabilityModel, ReviewModel } =
        resolveModels();

      const provider = await ProviderModel.findById(providerId);
      if (!provider) {
        throw createHttpError(404, 'Service provider not found.');
      }

      const [services, availability, ratingMap] = await Promise.all([
        ServiceModel.find({
          providerId: provider._id,
          isActive: { $ne: false },
        }),
        AvailabilityModel.findOne({ providerId: provider._id }),
        loadRatingsByProvider(ReviewModel, [provider._id]),
      ]);

      const customerCoords =
        lat !== null &&
        lng !== null &&
        !Number.isNaN(Number(lat)) &&
        !Number.isNaN(Number(lng))
          ? { lat: Number(lat), lng: Number(lng) }
          : null;

      return formatProviderDiscoveryCard({
        provider,
        services: services.map(formatServiceItem),
        availability,
        customerCoords,
        ratingSummary: ratingMap.get(String(provider._id)) || {
          rating: 0,
          reviewCount: 0,
        },
        includeWeeklySchedule: true,
      });
    },
  };
}

const discoveryService = createDiscoveryService();
export default discoveryService;
