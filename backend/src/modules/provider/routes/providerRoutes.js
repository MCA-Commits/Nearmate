function resolveExpress(expressInstance) {
  if (expressInstance && typeof expressInstance.Router === 'function') {
    return expressInstance;
  }
  return require('express');
}

/**
 * Registers provider profile, category, upload, and public profile routes.
 * Note: Specific routes (/me, /categories, /uploads) must be mounted before /:id.
 */
function createProviderProfileRoutes({ express, controller, requireAuth }) {
  const expressLib = resolveExpress(express);
  const router = expressLib.Router();

  router.get('/categories', controller.getCategories);
  router.get('/uploads/config', requireAuth, controller.getUploadConfig);
  router.post('/uploads/sign', requireAuth, controller.signUpload);
  router.post('/uploads', requireAuth, controller.uploadAsset);

  router.post('/profile', requireAuth, controller.createProfile);
  router.get('/me', requireAuth, controller.getMyProfile);
  router.put('/me', requireAuth, controller.updateMyProfile);

  return router;
}

function createPublicProviderRoutes({ express, controller }) {
  const expressLib = resolveExpress(express);
  const router = expressLib.Router();

  router.get('/:id', controller.getProviderById);

  return router;
}

module.exports = {
  createProviderProfileRoutes,
  createPublicProviderRoutes,
};
