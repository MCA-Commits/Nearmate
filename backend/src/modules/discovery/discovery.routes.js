import { Router } from 'express';
import defaultDiscoveryController, {
  createDiscoveryController,
} from './discovery.controller.js';

export function createDiscoveryRoutes(controller = defaultDiscoveryController) {
  const router = Router();

  router.get('/categories', controller.getCategories);
  router.get('/providers', controller.discoverProviders);
  router.get('/services', controller.discoverServices);
  router.get('/providers/:providerId', controller.getProviderDetails);

  return router;
}

const discoveryRoutes = createDiscoveryRoutes();
export default discoveryRoutes;
