import mongoose from 'mongoose';
import ApiResponse from '../../utils/ApiResponse.js';
import asyncHandler from '../../utils/asyncHandler.js';
import SearchLog from '../admin/models/SearchLog.js';
import defaultDiscoveryService from './discovery.service.js';
import { parseDiscoveryFilters } from './discovery.validation.js';

function logDiscoverySearch(filters) {
  if (mongoose.connection?.readyState !== 1) return;
  const queryText = String(filters.q || filters.category || '').trim();
  if (!queryText || queryText === 'all') return;
  SearchLog.create({
    query: queryText.toLowerCase(),
    categoryName: filters.category && filters.category !== 'all' ? filters.category : '',
    city: filters.city || '',
  }).catch(() => {});
}

export function createDiscoveryController(discoveryService = defaultDiscoveryService) {
  return {
    getCategories: asyncHandler(async (_req, res) => {
      const categories = await discoveryService.getDiscoveryCategories();
      return ApiResponse.success(
        res,
        200,
        'Discovery categories retrieved successfully',
        { categories }
      );
    }),

    discoverProviders: asyncHandler(async (req, res) => {
      const filters = parseDiscoveryFilters(req.query);
      const data = await discoveryService.discoverProviders(filters);
      logDiscoverySearch(filters);
      return ApiResponse.success(
        res,
        200,
        'Nearby providers retrieved successfully',
        data
      );
    }),

    discoverServices: asyncHandler(async (req, res) => {
      const filters = parseDiscoveryFilters(req.query);
      const data = await discoveryService.discoverServices(filters);
      logDiscoverySearch(filters);
      return ApiResponse.success(
        res,
        200,
        'Services retrieved successfully',
        data
      );
    }),

    getProviderDetails: asyncHandler(async (req, res) => {
      const hasLat = req.query.lat !== undefined && req.query.lat !== '';
      const hasLng = req.query.lng !== undefined && req.query.lng !== '';
      const provider = await discoveryService.getProviderDetails(
        req.params.providerId,
        {
          lat: hasLat ? Number(req.query.lat) : null,
          lng: hasLng ? Number(req.query.lng) : null,
        }
      );
      return ApiResponse.success(
        res,
        200,
        'Provider discovery profile retrieved successfully',
        { provider }
      );
    }),
  };
}

const discoveryController = createDiscoveryController();
export default discoveryController;
