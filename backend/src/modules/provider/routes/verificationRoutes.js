function resolveExpress(expressInstance) {
  if (expressInstance && typeof expressInstance.Router === 'function') {
    return expressInstance;
  }
  return require('express');
}

function createVerificationRoutes({ express, controller, requireAuth }) {
  const expressLib = resolveExpress(express);
  const router = expressLib.Router();

  router.post('/', requireAuth, controller.submitVerification);
  router.get('/', requireAuth, controller.getVerificationStatus);
  router.post('/resubmit', requireAuth, controller.resubmitVerification);

  return router;
}

module.exports = { createVerificationRoutes };
