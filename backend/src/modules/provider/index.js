const constants = require('./constants/providerConstants');
const {
  Provider,
  createProviderModel,
  calculateProfileCompletion,
  toPublicProviderDTO,
} = require('./models/Provider');
const { Service, createServiceModel } = require('./models/Service');
const {
  Availability,
  createAvailabilityModel,
  buildDefaultWeeklySchedule,
} = require('./models/Availability');
const { createRequireProviderAuth } = require('./middleware/providerAuthMiddleware');
const { createUploadService } = require('./services/uploadService');
const { createProviderService } = require('./services/providerService');
const { createServiceManagementService } = require('./services/serviceManagementService');
const { createAvailabilityService } = require('./services/availabilityService');
const { createVerificationService } = require('./services/verificationService');
const { createProviderController } = require('./controllers/providerController');
const { createServiceController } = require('./controllers/serviceController');
const { createAvailabilityController } = require('./controllers/availabilityController');
const { createVerificationController } = require('./controllers/verificationController');
const {
  createProviderProfileRoutes,
  createPublicProviderRoutes,
} = require('./routes/providerRoutes');
const { createServiceRoutes } = require('./routes/serviceRoutes');
const { createAvailabilityRoutes } = require('./routes/availabilityRoutes');
const { createVerificationRoutes } = require('./routes/verificationRoutes');

function resolveSharedMongoose(mongooseInstance) {
  if (mongooseInstance) return mongooseInstance;
  try {
    return require('mongoose');
  } catch {
    return null;
  }
}

function resolveSharedCategoryModel(mongooseInstance) {
  if (!mongooseInstance || !mongooseInstance.models) return null;
  return mongooseInstance.models.Category || null;
}

/**
 * Factory to instantiate the entire Module 2 backend using the existing shared
 * Mongoose connection, Express instance, Module 1 auth middleware, and Cloudinary adapter.
 *
 * Mount in backend/src/app.js as:
 *   const { router } = createProviderModule({ authMiddleware: protect });
 *   app.use('/api/providers', router);
 */
function createProviderModule(options = {}) {
  const {
    express = null,
    mongoose = null,
    authMiddleware = null,
    allowedRoles,
    enforceRole = true,
    cloudinaryAdapter = null,
    CategoryModel = null,
    models = {},
  } = options;

  const mongooseInstance = resolveSharedMongoose(mongoose);
  const ProviderModel =
    models.Provider || (mongooseInstance ? createProviderModel(mongooseInstance) : Provider);
  const ServiceModel =
    models.Service || (mongooseInstance ? createServiceModel(mongooseInstance) : Service);
  const AvailabilityModel =
    models.Availability ||
    (mongooseInstance ? createAvailabilityModel(mongooseInstance) : Availability);
  const ResolvedCategoryModel = CategoryModel || resolveSharedCategoryModel(mongooseInstance);

  const requireAuth = createRequireProviderAuth({
    authMiddleware,
    allowedRoles,
    enforceRole,
  });

  const uploadService = createUploadService({ cloudinaryAdapter });
  const providerService = createProviderService({
    ProviderModel,
    AvailabilityModel,
    CategoryModel: ResolvedCategoryModel,
  });
  const serviceManagementService = createServiceManagementService({
    ProviderModel,
    ServiceModel,
  });
  const availabilityService = createAvailabilityService({
    ProviderModel,
    AvailabilityModel,
  });
  const verificationService = createVerificationService({ ProviderModel });

  const controllers = {
    providerController: createProviderController({ providerService, uploadService }),
    serviceController: createServiceController({ serviceManagementService }),
    availabilityController: createAvailabilityController({ availabilityService }),
    verificationController: createVerificationController({ verificationService }),
  };

  const expressLib = express || require('express');
  const router = expressLib.Router();

  // Mount specific nested resource routers BEFORE the public /:id route
  router.use('/services', createServiceRoutes({
    express: expressLib,
    controller: controllers.serviceController,
    requireAuth,
  }));
  router.use('/availability', createAvailabilityRoutes({
    express: expressLib,
    controller: controllers.availabilityController,
    requireAuth,
  }));
  router.use('/verification', createVerificationRoutes({
    express: expressLib,
    controller: controllers.verificationController,
    requireAuth,
  }));
  router.use('/', createProviderProfileRoutes({
    express: expressLib,
    controller: controllers.providerController,
    requireAuth,
  }));
  router.use('/', createPublicProviderRoutes({
    express: expressLib,
    controller: controllers.providerController,
  }));

  return {
    router,
    models: {
      Provider: ProviderModel,
      Service: ServiceModel,
      Availability: AvailabilityModel,
    },
    services: {
      uploadService,
      providerService,
      serviceManagementService,
      availabilityService,
      verificationService,
    },
    controllers,
    requireAuth,
  };
}

module.exports = {
  createProviderModule,
  constants,
  Provider,
  Service,
  Availability,
  createProviderModel,
  createServiceModel,
  createAvailabilityModel,
  calculateProfileCompletion,
  toPublicProviderDTO,
  buildDefaultWeeklySchedule,
  createProviderService,
  createServiceManagementService,
  createAvailabilityService,
  createVerificationService,
  createUploadService,
};
