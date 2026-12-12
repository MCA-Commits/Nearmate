function resolveExpress(expressInstance) {
  if (expressInstance && typeof expressInstance.Router === 'function') {
    return expressInstance;
  }
  return require('express');
}

function createAvailabilityRoutes({ express, controller, requireAuth }) {
  const expressLib = resolveExpress(express);
  const router = expressLib.Router();

  router.get('/', requireAuth, controller.getMyAvailability);
  router.put('/', requireAuth, controller.updateAvailability);
  router.put('/schedule', requireAuth, controller.updateSchedule);
  router.put('/temporary', requireAuth, controller.updateTemporaryUnavailability);

  return router;
}

module.exports = { createAvailabilityRoutes };
