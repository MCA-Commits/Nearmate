const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const {
  constants,
  createProviderModule,
  createProviderModel,
  createServiceModel,
  createAvailabilityModel,
  calculateProfileCompletion,
  toPublicProviderDTO,
  createProviderService,
  createServiceManagementService,
  createAvailabilityService,
  createVerificationService,
  createUploadService,
} = require('../index');
const { createRequireProviderAuth } = require('../middleware/providerAuthMiddleware');
const { createProviderController } = require('../controllers/providerController');
const { createServiceController } = require('../controllers/serviceController');
const { createAvailabilityController } = require('../controllers/availabilityController');
const { createVerificationController } = require('../controllers/verificationController');
const { validateUploadFile } = require('../services/uploadService');

let idCounter = 1;
function makeObjectId(seed) {
  const hex = (seed || idCounter++).toString(16).padStart(24, '0');
  return hex.slice(-24);
}

function createInMemoryStores() {
  const providers = [];
  const services = [];
  const availability = [];

  function matchesQuery(doc, query = {}) {
    return Object.entries(query).every(([key, value]) => {
      if (value && typeof value === 'object' && '$ne' in value) {
        return doc[key] !== value.$ne;
      }
      return String(doc[key]) === String(value);
    });
  }

  function wrapDoc(collection, raw) {
    const doc = {
      ...raw,
      async save() {
        doc.updatedAt = new Date();
        const idx = collection.findIndex((item) => String(item._id) === String(doc._id));
        if (idx >= 0) {
          collection[idx] = { ...doc };
        }
        return doc;
      },
      toObject() {
        return { ...doc };
      },
    };
    return doc;
  }

  function makeModel(collection) {
    return {
      async findOne(query) {
        const found = collection.find((doc) => matchesQuery(doc, query));
        return found ? wrapDoc(collection, found) : null;
      },
      async findById(id) {
        const found = collection.find((doc) => String(doc._id) === String(id));
        return found ? wrapDoc(collection, found) : null;
      },
      find(query = {}) {
        const matched = collection
          .filter((doc) => matchesQuery(doc, query))
          .map((doc) => wrapDoc(collection, doc));
        return {
          sort() {
            return Promise.resolve(matched);
          },
          then(resolve, reject) {
            return Promise.resolve(matched).then(resolve, reject);
          },
        };
      },
      async create(payload) {
        const now = new Date();
        const doc = {
          ...payload,
          _id: payload._id || makeObjectId(),
          createdAt: now,
          updatedAt: now,
        };
        collection.push(doc);
        return wrapDoc(collection, doc);
      },
      async findOneAndUpdate(query, update) {
        const idx = collection.findIndex((doc) => matchesQuery(doc, query));
        if (idx < 0) return null;
        collection[idx] = {
          ...collection[idx],
          ...(update.$set || update),
          updatedAt: new Date(),
        };
        return wrapDoc(collection, collection[idx]);
      },
      async deleteOne(query) {
        const idx = collection.findIndex((doc) => matchesQuery(doc, query));
        if (idx < 0) return { deletedCount: 0 };
        collection.splice(idx, 1);
        return { deletedCount: 1 };
      },
    };
  }

  return {
    providers,
    services,
    availability,
    ProviderModel: makeModel(providers),
    ServiceModel: makeModel(services),
    AvailabilityModel: makeModel(availability),
  };
}

function createMockExpress() {
  const allRoutes = [];

  function makeRouter() {
    const routes = [];
    const router = {
      routes,
      get(path, ...handlers) {
        routes.push({ method: 'GET', path, handlers });
      },
      post(path, ...handlers) {
        routes.push({ method: 'POST', path, handlers });
      },
      put(path, ...handlers) {
        routes.push({ method: 'PUT', path, handlers });
      },
      patch(path, ...handlers) {
        routes.push({ method: 'PATCH', path, handlers });
      },
      delete(path, ...handlers) {
        routes.push({ method: 'DELETE', path, handlers });
      },
      use(prefix, childRouter) {
        if (childRouter && Array.isArray(childRouter.routes)) {
          for (const route of childRouter.routes) {
            const joined = `${prefix === '/' ? '' : prefix}${route.path === '/' ? '' : route.path}` || '/';
            allRoutes.push({ method: route.method, path: joined, handlers: route.handlers });
            routes.push({ method: route.method, path: joined, handlers: route.handlers });
          }
        }
      },
    };
    return router;
  }

  return {
    Router: makeRouter,
    allRoutes,
  };
}

function createMockResponse() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

describe('Module 2: Provider Models & Schema Builders', () => {
  it('initializes Provider, Service, and Availability models using shared Mongoose instance without creating a new connection', () => {
    const registeredModels = {};
    const calls = [];

    function MockSchema(definition, options) {
      this.definition = definition;
      this.options = options;
      this.indexes = [];
      this.hooks = [];
    }
    MockSchema.Types = { ObjectId: 'ObjectId' };
    MockSchema.ObjectId = 'ObjectId';
    MockSchema.prototype.index = function index(fields, opts) {
      this.indexes.push({ fields, opts });
    };
    MockSchema.prototype.pre = function pre(event, fn) {
      this.hooks.push({ event, fn });
    };

    const mockMongoose = {
      Schema: MockSchema,
      models: registeredModels,
      connect() {
        throw new Error('Must never call mongoose.connect inside Module 2');
      },
      createConnection() {
        throw new Error('Must never call mongoose.createConnection inside Module 2');
      },
      model(name, schema) {
        calls.push({ name, collection: schema.options.collection });
        const modelObj = { modelName: name, schema };
        registeredModels[name] = modelObj;
        return modelObj;
      },
    };

    const ProviderModel = createProviderModel(mockMongoose);
    const ServiceModel = createServiceModel(mockMongoose);
    const AvailabilityModel = createAvailabilityModel(mockMongoose);

    assert.equal(ProviderModel.modelName, 'Provider');
    assert.equal(ServiceModel.modelName, 'Service');
    assert.equal(AvailabilityModel.modelName, 'Availability');
    assert.deepEqual(calls, [
      { name: 'Provider', collection: 'providers' },
      { name: 'Service', collection: 'services' },
      { name: 'Availability', collection: 'availability' },
    ]);
  });

  it('calculates profile completion and strips private verification documents in public DTO', () => {
    const completion = calculateProfileCompletion({
      providerType: 'business',
      businessName: 'Apex Auto Care',
      ownerName: 'Karthik R',
      contactNumber: '9876543210',
      email: 'apex@example.com',
      address: '12 Main Road',
      city: 'Erode',
      pinCode: '638001',
    });

    assert.ok(completion.percentage > 50);
    assert.equal(completion.isComplete, false);
    assert.ok(completion.missingFields.includes('profileImage'));

    const publicDto = toPublicProviderDTO({
      _id: makeObjectId(99),
      userId: makeObjectId(1),
      providerType: 'business',
      businessName: 'Apex Auto Care',
      ownerName: 'Karthik R',
      contactNumber: '9876543210',
      email: 'apex@example.com',
      address: '12 Main Road',
      city: 'Erode',
      pinCode: '638001',
      verification: {
        status: 'approved',
        identityDocuments: [{ docType: 'Aadhaar', url: 'https://example.com/secret-id.pdf' }],
        rejectionReason: '',
      },
    });

    assert.equal(publicDto.isVerified, true);
    assert.equal(publicDto.verificationStatus, 'approved');
    assert.equal(publicDto.verification, undefined);
    assert.equal(publicDto.identityDocuments, undefined);
  });
});

describe('Module 2: Provider Profile, Service CRUD, Availability & Verification', () => {
  const userA = makeObjectId(101);
  const userB = makeObjectId(202);

  it('supports creating, reading, updating provider profile and blocks duplicate profiles or self-verification', async () => {
    const stores = createInMemoryStores();
    const providerService = createProviderService(stores);

    const created = await providerService.createProviderProfile(userA, {
      providerType: 'business',
      businessName: 'Sri Murugan Plumbing',
      ownerName: 'Murugan S',
      contactNumber: '+91 9876543210',
      whatsappNumber: '+91 9876543210',
      email: 'murugan@example.com',
      address: '45 Bazaar Street',
      city: 'Coimbatore',
      pinCode: '641001',
      yearsOfExperience: 7,
    });

    assert.equal(created.businessName, 'Sri Murugan Plumbing');
    assert.equal(stores.availability.length, 1);

    await assert.rejects(
      () =>
        providerService.createProviderProfile(userA, {
          providerType: 'individual',
          ownerName: 'Murugan S',
          contactNumber: '9876543210',
          email: 'murugan@example.com',
          address: '45 Bazaar Street',
          city: 'Coimbatore',
          pinCode: '641001',
        }),
      (err) => err.statusCode === 409
    );

    // Reject attempts to sneak verification approval into profile update
    await assert.rejects(
      () =>
        providerService.updateMyProviderProfile(userA, {
          verificationStatus: 'approved',
        }),
      (err) => err.statusCode === 400
    );

    const updated = await providerService.updateMyProviderProfile(userA, {
      businessDescription: '24/7 residential and commercial plumbing repair specialists.',
    });
    assert.match(updated.businessDescription, /plumbing repair/);

    const categories = await providerService.getCategories();
    assert.equal(categories.length, 8);
  });

  it('enforces full service CRUD and strict provider ownership checks', async () => {
    const stores = createInMemoryStores();
    const providerService = createProviderService(stores);
    const serviceMgmt = createServiceManagementService(stores);

    await providerService.createProviderProfile(userA, {
      providerType: 'individual',
      ownerName: 'Arun K',
      contactNumber: '9876543211',
      email: 'arun@example.com',
      address: '10 Park Road',
      city: 'Erode',
      pinCode: '638001',
    });

    await providerService.createProviderProfile(userB, {
      providerType: 'individual',
      ownerName: 'Bala T',
      contactNumber: '9876543212',
      email: 'bala@example.com',
      address: '22 Lake Road',
      city: 'Salem',
      pinCode: '636001',
    });

    const createdService = await serviceMgmt.createService(userA, {
      serviceName: 'Pipe Leak & Tap Repair',
      category: 'Plumbing',
      description: 'Quick leak inspection, tap replacement, and pipe joint sealing.',
      startingPrice: 300,
      priceUnit: 'per_visit',
    });

    assert.equal(createdService.isActive, true);

    // Ownership enforcement: userB must receive 403 on read/update/toggle/delete
    await assert.rejects(
      () => serviceMgmt.getMyServiceById(userB, String(createdService._id)),
      (err) => err.statusCode === 403
    );
    await assert.rejects(
      () =>
        serviceMgmt.updateService(userB, String(createdService._id), {
          startingPrice: 999,
        }),
      (err) => err.statusCode === 403
    );
    await assert.rejects(
      () => serviceMgmt.deleteService(userB, String(createdService._id)),
      (err) => err.statusCode === 403
    );

    const deactivated = await serviceMgmt.toggleServiceStatus(
      userA,
      String(createdService._id),
      { isActive: false }
    );
    assert.equal(deactivated.isActive, false);

    const updated = await serviceMgmt.updateService(userA, String(createdService._id), {
      startingPrice: 350,
    });
    assert.equal(updated.startingPrice, 350);

    const deleted = await serviceMgmt.deleteService(userA, String(createdService._id));
    assert.equal(deleted.deletedId, String(createdService._id));
  });

  it('supports availability status updates, weekly schedules, breaks, radius, and temporary unavailability', async () => {
    const stores = createInMemoryStores();
    const providerService = createProviderService(stores);
    const availabilityService = createAvailabilityService(stores);

    await providerService.createProviderProfile(userA, {
      providerType: 'individual',
      ownerName: 'Ravi M',
      contactNumber: '9876543213',
      email: 'ravi@example.com',
      address: '5 Temple Street',
      city: 'Madurai',
      pinCode: '625001',
    });

    const statusUpdated = await availabilityService.updateAvailability(userA, {
      status: constants.AVAILABILITY_STATUSES.AVAILABLE_NOW,
      coverageRadiusKm: 10,
    });
    assert.equal(statusUpdated.status, 'available_now');
    assert.equal(statusUpdated.coverageRadiusKm, 10);

    const scheduleUpdated = await availabilityService.updateWeeklySchedule(userA, {
      workingDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
      openingTime: '08:30',
      closingTime: '19:00',
      breaks: [{ label: 'Lunch', startTime: '13:00', endTime: '14:00' }],
    });
    assert.equal(scheduleUpdated.openingTime, '08:30');
    assert.equal(scheduleUpdated.breaks.length, 1);

    const tempUpdated = await availabilityService.updateTemporaryUnavailability(userA, {
      isEnabled: true,
      reason: 'Annual family function',
      startDate: '2026-12-20',
      endDate: '2026-12-22',
    });
    assert.equal(tempUpdated.status, 'temporarily_unavailable');
    assert.equal(tempUpdated.temporaryUnavailability.isEnabled, true);
  });

  it('enforces verification submission lifecycle and prevents provider self-approval', async () => {
    const stores = createInMemoryStores();
    const providerService = createProviderService(stores);
    const verificationService = createVerificationService(stores);

    const profile = await providerService.createProviderProfile(userA, {
      providerType: 'business',
      businessName: 'Metro AC Repair',
      ownerName: 'Suresh P',
      contactNumber: '9876543214',
      email: 'metro@example.com',
      address: '88 Cross Cut Road',
      city: 'Coimbatore',
      pinCode: '641012',
    });

    // Business accounts require both identityDocuments and businessDocuments
    await assert.rejects(
      () =>
        verificationService.submitVerification(userA, {
          identityDocuments: [
            {
              docType: 'Aadhaar Card',
              url: 'https://res.cloudinary.com/demo/image/upload/id.jpg',
              mimeType: 'image/jpeg',
              size: 102400,
            },
          ],
        }),
      (err) => err.statusCode === 400
    );

    // Reject self-approval fields
    await assert.rejects(
      () =>
        verificationService.submitVerification(userA, {
          status: 'approved',
          identityDocuments: [
            {
              docType: 'Aadhaar Card',
              url: 'https://res.cloudinary.com/demo/image/upload/id.jpg',
            },
          ],
          businessDocuments: [
            {
              docType: 'GST Certificate',
              url: 'https://res.cloudinary.com/demo/image/upload/gst.pdf',
            },
          ],
        }),
      (err) => err.statusCode === 400
    );

    const submitted = await verificationService.submitVerification(userA, {
      identityDocuments: [
        {
          docType: 'Aadhaar Card',
          docNumberMasked: 'XXXX-XXXX-4321',
          url: 'https://res.cloudinary.com/demo/image/upload/id.jpg',
          mimeType: 'image/jpeg',
          size: 204800,
        },
      ],
      businessDocuments: [
        {
          docType: 'GST Registration Certificate',
          url: 'https://res.cloudinary.com/demo/image/upload/gst.pdf',
          mimeType: 'application/pdf',
          size: 409600,
        },
      ],
    });
    assert.equal(submitted.status, 'pending');

    // Cannot resubmit while pending
    await assert.rejects(
      () =>
        verificationService.resubmitVerification(userA, {
          identityDocuments: submitted.identityDocuments,
          businessDocuments: submitted.businessDocuments,
        }),
      (err) => err.statusCode === 409
    );

    // Simulate Module 5 Admin rejection directly in store
    stores.providers[0].verification.status = 'rejected';
    stores.providers[0].verification.rejectionReason = 'Document scan was blurry';

    const statusView = await verificationService.getVerificationStatus(userA);
    assert.equal(statusView.status, 'rejected');
    assert.equal(statusView.rejectionReason, 'Document scan was blurry');
    assert.equal(statusView.canResubmit, true);

    const resubmitted = await verificationService.resubmitVerification(userA, {
      identityDocuments: submitted.identityDocuments,
      businessDocuments: submitted.businessDocuments,
      notes: 'Uploaded clearer scan',
    });
    assert.equal(resubmitted.status, 'pending');
    assert.equal(resubmitted.rejectionReason, '');
    assert.ok(profile._id);
  });

  it('validates upload file types and sizes and rejects unauthorized or invalid role requests', async () => {
    assert.throws(
      () =>
        validateUploadFile(
          { mimeType: 'image/svg+xml', size: 1024, originalName: 'bad.svg' },
          { scope: 'profile' }
        ),
      (err) => err.statusCode === 400
    );
    assert.throws(
      () =>
        validateUploadFile(
          { mimeType: 'image/jpeg', size: 9 * 1024 * 1024, originalName: 'huge.jpg' },
          { scope: 'profile' }
        ),
      (err) => err.statusCode === 400
    );

    const requireAuth = createRequireProviderAuth({ enforceRole: true });
    const unauthRes = createMockResponse();
    requireAuth({}, unauthRes, () => {
      throw new Error('Should not call next when unauthenticated');
    });
    assert.equal(unauthRes.statusCode, 401);

    const forbiddenRes = createMockResponse();
    requireAuth({ user: { id: userA, role: 'customer' } }, forbiddenRes, () => {
      throw new Error('Should not call next for non-provider role');
    });
    assert.equal(forbiddenRes.statusCode, 403);

    let nextCalled = false;
    const okRes = createMockResponse();
    requireAuth({ user: { id: userA, role: 'provider' } }, okRes, () => {
      nextCalled = true;
    });
    assert.equal(nextCalled, true);
  });

  it('wires all REST endpoints in expected order and handles controller responses cleanly', async () => {
    const stores = createInMemoryStores();
    const mockExpress = createMockExpress();

    const mod = createProviderModule({
      express: mockExpress,
      models: {
        Provider: stores.ProviderModel,
        Service: stores.ServiceModel,
        Availability: stores.AvailabilityModel,
      },
      authMiddleware: (req, _res, next) => {
        req.user = { id: userA, role: 'provider' };
        next();
      },
    });

    const routePaths = mockExpress.allRoutes.map((r) => `${r.method} ${r.path}`);
    assert.ok(routePaths.includes('POST /profile'));
    assert.ok(routePaths.includes('GET /me'));
    assert.ok(routePaths.includes('PUT /me'));
    assert.ok(routePaths.includes('GET /:id'));
    assert.ok(routePaths.includes('POST /services'));
    assert.ok(routePaths.includes('GET /services'));
    assert.ok(routePaths.includes('GET /services/:id'));
    assert.ok(routePaths.includes('PUT /services/:id'));
    assert.ok(routePaths.includes('DELETE /services/:id'));
    assert.ok(routePaths.includes('PATCH /services/:id/status'));
    assert.ok(routePaths.includes('GET /availability'));
    assert.ok(routePaths.includes('PUT /availability'));
    assert.ok(routePaths.includes('PUT /availability/schedule'));
    assert.ok(routePaths.includes('PUT /availability/temporary'));
    assert.ok(routePaths.includes('POST /verification'));
    assert.ok(routePaths.includes('GET /verification'));
    assert.ok(routePaths.includes('POST /verification/resubmit'));

    // Ensure specific routes are mounted before /:id
    assert.ok(routePaths.indexOf('GET /me') < routePaths.indexOf('GET /:id'));
    assert.ok(routePaths.indexOf('GET /services') < routePaths.indexOf('GET /:id'));
    assert.ok(routePaths.indexOf('GET /availability') < routePaths.indexOf('GET /:id'));
    assert.ok(routePaths.indexOf('GET /verification') < routePaths.indexOf('GET /:id'));

    // Exercise controller HTTP status codes
    const providerCtrl = createProviderController({
      providerService: mod.services.providerService,
      uploadService: createUploadService(),
    });
    const serviceCtrl = createServiceController({
      serviceManagementService: mod.services.serviceManagementService,
    });
    const availCtrl = createAvailabilityController({
      availabilityService: mod.services.availabilityService,
    });
    const verifCtrl = createVerificationController({
      verificationService: mod.services.verificationService,
    });

    const resCreate = createMockResponse();
    await providerCtrl.createProfile(
      {
        authenticatedUserId: userA,
        body: {
          providerType: 'individual',
          ownerName: 'Dinesh V',
          contactNumber: '9876543215',
          email: 'dinesh@example.com',
          address: '7 Gandhi Nagar',
          city: 'Trichy',
          pinCode: '620001',
        },
      },
      resCreate,
      (err) => {
        throw err;
      }
    );
    assert.equal(resCreate.statusCode, 201);
    assert.equal(resCreate.body.success, true);

    const resAvail = createMockResponse();
    await availCtrl.getMyAvailability({ authenticatedUserId: userA }, resAvail, (err) => {
      throw err;
    });
    assert.equal(resAvail.statusCode, 200);

    const resSvcList = createMockResponse();
    await serviceCtrl.listMyServices({ authenticatedUserId: userA, query: {} }, resSvcList, (err) => {
      throw err;
    });
    assert.equal(resSvcList.statusCode, 200);
    assert.equal(resSvcList.body.count, 0);

    const resVerif = createMockResponse();
    await verifCtrl.getVerificationStatus({ authenticatedUserId: userA }, resVerif, (err) => {
      throw err;
    });
    assert.equal(resVerif.statusCode, 200);
    assert.equal(resVerif.body.data.status, 'not_submitted');
  });
});
