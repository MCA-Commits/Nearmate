import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import express from 'express';
import { createAdminService } from '../admin.service.js';
import { createAdminController } from '../admin.controller.js';
import { createAdminRouter } from '../admin.routes.js';
import {
  formatAdminBooking,
  formatAdminProvider,
  formatAdminUser,
  normalizeBookingStatus,
} from '../admin.utils.js';

function createMockRes() {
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

describe('Module 5: Admin Formatting & Normalization', () => {
  it('normalizes users, providers, and mixed Module 1/Module 4 bookings', () => {
    const user = formatAdminUser({
      _id: 'u1',
      firstName: 'Arun',
      lastName: 'Kumar',
      email: 'arun@example.com',
      mobile: '9876543210',
      role: 'customer',
      isActive: false,
    });
    assert.equal(user.name, 'Arun Kumar');
    assert.equal(user.status, 'blocked');

    const provider = formatAdminProvider({
      _id: 'p1',
      userId: { _id: 'u2', firstName: 'Suresh', lastName: 'M', email: 's@ex.com' },
      businessName: 'Suresh Auto Care',
      ownerName: 'Suresh M',
      city: 'Coimbatore',
      pinCode: '641001',
      verification: {
        status: 'pending',
        identityDocuments: [
          {
            docType: 'Aadhaar Card',
            docNumberMasked: 'XXXX-1234',
            url: 'https://example.com/id.jpg',
            verified: false,
          },
        ],
        businessDocuments: [],
      },
    });
    assert.equal(provider.verificationStatus, 'pending');
    assert.equal(provider.documents.length, 1);
    assert.equal(provider.documents[0]._id, 'identity:0');

    const booking = formatAdminBooking({
      _id: 'b1',
      bookingId: 'NM-20261212-5C2E7A',
      customerName: 'Ananya',
      providerName: 'Sri Murugan Auto',
      serviceName: 'Bike Repair',
      serviceCategory: 'Vehicle Services',
      serviceLocation: { city: 'Erode', landmark: 'Bus Stand' },
      status: 'On the way',
      isEmergencyBroadcast: true,
    });
    assert.equal(booking.referenceId, 'NM-20261212-5C2E7A');
    assert.equal(booking.status, 'on_the_way');
    assert.equal(booking.isEmergency, true);
    assert.equal(booking.city, 'Erode');
    assert.equal(normalizeBookingStatus('In progress'), 'in_progress');
  });
});

describe('Module 5: Admin Service & Controller Workflows', () => {
  it('prevents self-block/demotion, handles provider approval/rejection/suspension, and logs admin actions', async () => {
    const logs = [];
    const userStore = [
      {
        _id: 'admin-1',
        firstName: 'Platform',
        lastName: 'Admin',
        email: 'admin@nearmate.app',
        mobile: '9000000000',
        role: 'admin',
        isActive: true,
        async save() {
          return this;
        },
      },
      {
        _id: 'user-2',
        firstName: 'Ravi',
        lastName: 'K',
        email: 'ravi@example.com',
        mobile: '9876500001',
        role: 'provider',
        isActive: true,
        async save() {
          return this;
        },
      },
    ];

    const providerStore = [
      {
        _id: 'prov-1',
        userId: userStore[1],
        businessName: 'Ravi Electricals',
        ownerName: 'Ravi K',
        city: 'Salem',
        pinCode: '636001',
        verification: {
          status: 'pending',
          identityDocuments: [
            { docType: 'PAN Card', url: 'https://example.com/pan.png', verified: false },
          ],
          businessDocuments: [],
          rejectionReason: '',
        },
        markModified() {},
        async save() {
          return this;
        },
      },
    ];

    const mockDeps = {
      UserModel: {
        async findById(id) {
          return userStore.find((u) => u._id === id) || null;
        },
        async findByIdAndUpdate(id, update) {
          const u = userStore.find((item) => item._id === id);
          if (u) Object.assign(u, update);
          return u;
        },
      },
      ProviderModel: {
        findById(id) {
          const p = providerStore.find((item) => item._id === id) || null;
          return {
            populate: async () => p,
            then: (resolve) => Promise.resolve(p).then(resolve),
          };
        },
      },
      ServiceModel: {
        async countDocuments() {
          return 0;
        },
      },
      CategoryModel: {
        async find() {
          return [];
        },
      },
      ComplaintModel: {},
      AdminLogModel: {
        async create(entry) {
          logs.push(entry);
          return entry;
        },
      },
      SearchLogModel: {},
      getBookingsCollection: () => null,
    };

    const service = createAdminService(mockDeps);

    // Self-block & self-demotion guards
    await assert.rejects(
      () => service.updateUserStatus('admin-1', 'admin-1', 'blocked'),
      (err) => err.statusCode === 400
    );
    await assert.rejects(
      () => service.updateUserRole('admin-1', 'admin-1', 'customer'),
      (err) => err.statusCode === 400
    );

    // Block and unblock another user
    const blocked = await service.updateUserStatus('admin-1', 'user-2', 'blocked');
    assert.equal(blocked.status, 'blocked');
    assert.equal(blocked.isActive, false);

    // Verify document
    const docVerified = await service.verifyProviderDocument('admin-1', 'prov-1', {
      documentId: 'identity:0',
      verified: true,
    });
    assert.equal(docVerified.documents[0].verified, true);

    // Reject requires reason
    await assert.rejects(
      () => service.rejectProvider('admin-1', 'prov-1', '   '),
      (err) => err.statusCode === 400
    );

    // Approve provider reactivates linked user
    const approved = await service.approveProvider('admin-1', 'prov-1');
    assert.equal(approved.verificationStatus, 'approved');
    assert.equal(userStore[1].isActive, true);

    // Suspend provider deactivates linked user
    const suspended = await service.suspendProvider(
      'admin-1',
      'prov-1',
      'Fraud report verified'
    );
    assert.equal(suspended.verificationStatus, 'suspended');
    assert.equal(userStore[1].isActive, false);
    assert.ok(logs.length >= 4);
  });

  it('mounts all expected admin endpoints on Express router and handles controller responses', async () => {
    const controller = createAdminController({
      getDashboardStats: async () => ({ totalCustomers: 5 }),
      listUsers: async () => ({ items: [{ _id: 'u1' }], meta: { total: 1, page: 1, limit: 20, pages: 1 } }),
    });

    const router = createAdminRouter(controller);
    assert.ok(router.stack.length > 10);

    const statsRes = createMockRes();
    await controller.getStats({}, statsRes, (err) => {
      throw err;
    });
    assert.equal(statsRes.statusCode, 200);
    assert.equal(statsRes.body.success, true);
    assert.equal(statsRes.body.data.totalCustomers, 5);

    const usersRes = createMockRes();
    await controller.listUsers({ query: {} }, usersRes, (err) => {
      throw err;
    });
    assert.equal(usersRes.statusCode, 200);
    assert.equal(usersRes.body.data.length, 1);
    assert.equal(usersRes.body.meta.total, 1);

    // Sanity check express instance compatibility
    const testApp = express();
    testApp.use('/api/v1/admin', router);
    assert.ok(testApp);
  });
});
