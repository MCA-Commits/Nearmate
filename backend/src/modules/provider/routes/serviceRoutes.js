function resolveExpress(expressInstance) {
  if (expressInstance && typeof expressInstance.Router === 'function') {
    return expressInstance;
  }
  return require('express');
}

function createServiceRoutes({ express, controller, requireAuth }) {
  const expressLib = resolveExpress(express);
  const router = expressLib.Router();

  router.post('/', requireAuth, controller.createService);
  router.get('/', requireAuth, controller.listMyServices);
  router.get('/:id', requireAuth, controller.getServiceById);
  router.put('/:id', requireAuth, controller.updateService);
  router.delete('/:id', requireAuth, controller.deleteService);
  router.patch('/:id/status', requireAuth, controller.toggleServiceStatus);

  return router;
}

module.exports = { createServiceRoutes };
