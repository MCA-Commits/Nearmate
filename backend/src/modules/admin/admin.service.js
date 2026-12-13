import { createRequire } from 'node:module';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../../models/User.js';
import { getEnv } from '../../config/env.js';
import {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
} from '../../utils/tokenUtils.js';
import Category from './models/Category.js';
import Complaint from './models/Complaint.js';
import AdminLog from './models/AdminLog.js';
import SearchLog from './models/SearchLog.js';
import {
  ADMIN_USER_ROLES,
  COMPLAINT_STATUSES,
  INITIAL_CATEGORIES,
  USER_ACCOUNT_STATUSES,
} from './admin.constants.js';
import {
  escapeRegex,
  formatAdminBooking,
  formatAdminProvider,
  formatAdminUser,
  paginationMeta,
  parsePagination,
} from './admin.utils.js';

const require = createRequire(import.meta.url);
const {
  createProviderModel,
  createServiceModel,
} = require('../provider/index.js');

function createHttpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function getDefaultDeps() {
  return {
    UserModel: User,
    ProviderModel: createProviderModel(mongoose),
    ServiceModel: createServiceModel(mongoose),
    CategoryModel: Category,
    ComplaintModel: Complaint,
    AdminLogModel: AdminLog,
    SearchLogModel: SearchLog,
    getBookingsCollection: () => {
      if (mongoose.connection?.readyState === 1 && mongoose.connection?.db) {
        return mongoose.connection.db.collection('bookings');
      }
      return null;
    },
  };
}

function parseServices(services) {
  if (Array.isArray(services)) {
    return services.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof services === 'string') {
    return services
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function fillDays(from, to, rows = []) {
  const map = new Map(rows.map((row) => [row._id, row.count]));
  const days = [];
  const cursor = new Date(from);
  cursor.setHours(0, 0, 0, 0);
  const end = new Date(to);
  end.setHours(0, 0, 0, 0);
  while (cursor <= end) {
    const key = cursor.toISOString().slice(0, 10);
    days.push({ date: key, count: map.get(key) || 0 });
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

function parseDateRange(query = {}) {
  const from = query.from
    ? new Date(query.from)
    : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const to = query.to ? new Date(query.to) : new Date();
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) {
    throw createHttpError(400, 'Invalid date range filter.');
  }
  to.setHours(23, 59, 59, 999);
  return { from, to };
}

export function createAdminService(customDeps = {}) {
  const resolveDeps = () => ({
    ...getDefaultDeps(),
    ...customDeps,
  });

  async function recordAdminAction(
    adminId,
    action,
    targetType = '',
    targetId = '',
    details = {}
  ) {
    const { AdminLogModel } = resolveDeps();
    if (!AdminLogModel || !adminId) return;
    try {
      await AdminLogModel.create({
        admin: adminId,
        action,
        targetType,
        targetId: String(targetId || ''),
        details,
      });
    } catch {
      // Never fail primary admin actions if audit logging fails
    }
  }

  async function loginAdmin({ identifier, email, password }) {
    const { UserModel } = resolveDeps();
    const rawIdentifier = String(identifier || email || '').trim().toLowerCase();
    if (!rawIdentifier || !password) {
      throw createHttpError(400, 'Email and password are required.');
    }

    const user = await UserModel.findOne({ email: rawIdentifier }).select(
      '+password +passwordHash'
    );
    if (!user || user.role !== 'admin') {
      throw createHttpError(401, 'Invalid administrator credentials.');
    }
    if (!user.isActive) {
      throw createHttpError(403, 'This administrator account is blocked.');
    }

    const hashedPassword = user.password || user.get?.('passwordHash');
    if (!hashedPassword || typeof hashedPassword !== 'string') {
      throw createHttpError(401, 'Invalid administrator credentials.');
    }

    const matches = await bcrypt.compare(String(password), hashedPassword);
    if (!matches) {
      throw createHttpError(401, 'Invalid administrator credentials.');
    }

    const accessToken = generateAccessToken({ userId: user._id, role: user.role });
    const refreshToken = generateRefreshToken({ userId: user._id });
    user.refreshTokenHash = hashToken(refreshToken);
    user.lastLoginAt = new Date();
    await user.save();

    return {
      user: user.toSafeObject(),
      tokens: { accessToken, refreshToken },
    };
  }

  async function getDashboardStats() {
    const {
      UserModel,
      ProviderModel,
      CategoryModel,
      ComplaintModel,
      AdminLogModel,
      getBookingsCollection,
    } = resolveDeps();

    const bookingsCol = getBookingsCollection();

    const [
      totalCustomers,
      totalProviders,
      totalAdmins,
      totalCategories,
      providerVerificationRows,
      openComplaints,
      recentLogs,
      bookingStats,
    ] = await Promise.all([
      UserModel.countDocuments({ role: 'customer' }),
      UserModel.countDocuments({ role: 'provider' }),
      UserModel.countDocuments({ role: 'admin' }),
      CategoryModel.countDocuments(),
      ProviderModel.aggregate([
        {
          $group: {
            _id: { $ifNull: ['$verification.status', '$verificationStatus'] },
            count: { $sum: 1 },
          },
        },
      ]),
      ComplaintModel.countDocuments({ status: { $ne: 'resolved' } }),
      AdminLogModel.find()
        .populate('admin', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .limit(8),
      bookingsCol
        ? bookingsCol
            .aggregate([
              {
                $facet: {
                  total: [{ $count: 'count' }],
                  pending: [
                    { $match: { status: { $regex: /^pending$/i } } },
                    { $count: 'count' },
                  ],
                  completed: [
                    { $match: { status: { $regex: /^completed$/i } } },
                    { $count: 'count' },
                  ],
                  cancelled: [
                    { $match: { status: { $regex: /^cancelled$/i } } },
                    { $count: 'count' },
                  ],
                  emergency: [
                    {
                      $match: {
                        $and: [
                          {
                            $or: [
                              { isEmergency: true },
                              { isEmergencyBroadcast: true },
                              { bookingType: { $regex: /emergency/i } },
                            ],
                          },
                          {
                            status: {
                              $not: /^(completed|cancelled|rejected)$/i,
                            },
                          },
                        ],
                      },
                    },
                    { $count: 'count' },
                  ],
                  disputes: [
                    { $match: { hasDispute: true } },
                    { $count: 'count' },
                  ],
                },
              },
            ])
            .toArray()
        : Promise.resolve([]),
    ]);

    const verificationStats = {
      not_submitted: 0,
      pending: 0,
      approved: 0,
      rejected: 0,
      suspended: 0,
    };
    providerVerificationRows.forEach((row) => {
      const key = row._id || 'not_submitted';
      if (key in verificationStats) {
        verificationStats[key] = row.count;
      }
    });

    const bFacet = bookingStats[0] || {};
    const readCount = (arr) => (Array.isArray(arr) && arr[0]?.count) || 0;

    return {
      totalCustomers,
      totalProviders,
      totalAdmins,
      totalCategories,
      totalBookings: readCount(bFacet.total),
      pendingBookings: readCount(bFacet.pending),
      completedBookings: readCount(bFacet.completed),
      cancelledBookings: readCount(bFacet.cancelled),
      providerVerification: verificationStats,
      openComplaints,
      emergencyBookings: readCount(bFacet.emergency),
      openDisputes: readCount(bFacet.disputes),
      recentActivity: recentLogs.map((log) => ({
        _id: log._id,
        action: log.action,
        targetType: log.targetType,
        targetId: log.targetId,
        details: log.details,
        adminName: log.admin
          ? `${log.admin.firstName || ''} ${log.admin.lastName || ''}`.trim() ||
            log.admin.email
          : 'Admin',
        createdAt: log.createdAt,
      })),
    };
  }

  async function listAdminLogs(query = {}) {
    const { AdminLogModel } = resolveDeps();
    const { page, limit, skip } = parsePagination(query);
    const [items, total] = await Promise.all([
      AdminLogModel.find()
        .populate('admin', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      AdminLogModel.countDocuments(),
    ]);

    return {
      items: items.map((log) => ({
        _id: log._id,
        action: log.action,
        targetType: log.targetType,
        targetId: log.targetId,
        details: log.details,
        admin: log.admin ? formatAdminUser(log.admin) : null,
        createdAt: log.createdAt,
      })),
      meta: paginationMeta(total, page, limit),
    };
  }

  async function listUsers(query = {}) {
    const { UserModel, ProviderModel } = resolveDeps();
    const { page, limit, skip } = parsePagination(query);
    const filter = {};

    if (query.role && ADMIN_USER_ROLES.includes(query.role)) {
      filter.role = query.role;
    }
    if (query.status === 'active') {
      filter.isActive = true;
    } else if (query.status === 'blocked') {
      filter.isActive = false;
    }
    if (query.search) {
      const q = escapeRegex(String(query.search).trim());
      filter.$or = [
        { firstName: { $regex: q, $options: 'i' } },
        { lastName: { $regex: q, $options: 'i' } },
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { mobile: { $regex: q, $options: 'i' } },
        { city: { $regex: q, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      UserModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      UserModel.countDocuments(filter),
    ]);

    const userIds = users.map((u) => u._id);
    const providerProfiles = await ProviderModel.find({
      userId: { $in: userIds },
    }).select('userId city');
    const cityByUserId = {};
    providerProfiles.forEach((p) => {
      if (p.userId && p.city) cityByUserId[String(p.userId)] = p.city;
    });

    return {
      items: users.map((u) => formatAdminUser(u, cityByUserId)),
      meta: paginationMeta(total, page, limit),
    };
  }

  async function updateUserStatus(adminId, targetUserId, status) {
    const { UserModel } = resolveDeps();
    if (!USER_ACCOUNT_STATUSES.includes(status)) {
      throw createHttpError(400, 'Status must be active or blocked.');
    }

    const user = await UserModel.findById(targetUserId);
    if (!user) {
      throw createHttpError(404, 'User not found.');
    }
    if (String(user._id) === String(adminId) && status === 'blocked') {
      throw createHttpError(
        400,
        'You cannot block your own administrator account.'
      );
    }

    user.isActive = status === 'active';
    if (!user.isActive) {
      user.refreshTokenHash = null;
    }
    await user.save();

    await recordAdminAction(
      adminId,
      status === 'blocked' ? 'block_user' : 'unblock_user',
      'user',
      user._id,
      { email: user.email, status }
    );

    return formatAdminUser(user);
  }

  async function updateUserRole(adminId, targetUserId, role) {
    const { UserModel } = resolveDeps();
    if (!ADMIN_USER_ROLES.includes(role)) {
      throw createHttpError(400, 'Invalid role.');
    }

    const user = await UserModel.findById(targetUserId);
    if (!user) {
      throw createHttpError(404, 'User not found.');
    }
    if (String(user._id) === String(adminId) && role !== 'admin') {
      throw createHttpError(
        400,
        'You cannot change your own administrator role.'
      );
    }

    user.role = role;
    await user.save();

    await recordAdminAction(adminId, 'update_user_role', 'user', user._id, {
      email: user.email,
      role,
    });

    return formatAdminUser(user);
  }

  async function listProviders(query = {}) {
    const { ProviderModel } = resolveDeps();
    const { page, limit, skip } = parsePagination(query);
    const filter = {};

    if (query.verificationStatus) {
      filter['verification.status'] = query.verificationStatus;
    }
    if (query.search) {
      const q = escapeRegex(String(query.search).trim());
      filter.$or = [
        { businessName: { $regex: q, $options: 'i' } },
        { ownerName: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { city: { $regex: q, $options: 'i' } },
        { contactNumber: { $regex: q, $options: 'i' } },
      ];
    }

    const [providers, total] = await Promise.all([
      ProviderModel.find(filter)
        .populate('userId', 'firstName lastName email mobile role isActive')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      ProviderModel.countDocuments(filter),
    ]);

    return {
      items: providers.map((p) => formatAdminProvider(p)),
      meta: paginationMeta(total, page, limit),
    };
  }

  async function getProviderDetails(providerId) {
    const {
      ProviderModel,
      ServiceModel,
      ComplaintModel,
      getBookingsCollection,
    } = resolveDeps();

    const provider = await ProviderModel.findById(providerId).populate(
      'userId',
      'firstName lastName email mobile role isActive lastLoginAt createdAt'
    );
    if (!provider) {
      throw createHttpError(404, 'Provider not found.');
    }

    const bookingsCol = getBookingsCollection();
    const providerIdStr = String(provider._id);
    const bookingMatch = {
      $or: [{ provider: provider._id }, { providerId: providerIdStr }],
    };

    const [services, complaints, rawBookings, completedCount] = await Promise.all([
      ServiceModel.find({ providerId: provider._id }).sort({ createdAt: -1 }),
      ComplaintModel.find({ provider: provider._id })
        .populate('customer', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .limit(8),
      bookingsCol
        ? bookingsCol
            .find(bookingMatch)
            .sort({ createdAt: -1 })
            .limit(12)
            .toArray()
        : Promise.resolve([]),
      bookingsCol
        ? bookingsCol.countDocuments({
            ...bookingMatch,
            status: { $regex: /^completed$/i },
          })
        : Promise.resolve(0),
    ]);

    return {
      provider: formatAdminProvider(provider),
      services,
      activity: {
        recentBookings: rawBookings.map((b) => formatAdminBooking(b)),
        recentComplaints: complaints,
        completedJobs: completedCount,
        serviceCount: services.length,
        lastActiveAt:
          provider.userId?.lastLoginAt || provider.updatedAt || null,
      },
    };
  }

  async function setProviderVerification(adminId, providerId, status, reason = '') {
    const { ProviderModel, UserModel } = resolveDeps();
    const provider = await ProviderModel.findById(providerId).populate(
      'userId',
      'firstName lastName email mobile role isActive'
    );
    if (!provider) {
      throw createHttpError(404, 'Provider not found.');
    }

    provider.verification = provider.verification || {};
    provider.verification.status = status;
    provider.verification.reviewedAt = new Date();
    provider.verification.reviewedBy = adminId;
    provider.verification.rejectionReason =
      status === 'rejected' || status === 'suspended' ? reason : '';

    await provider.save();

    const linkedUserId = provider.userId?._id || provider.userId;
    if (linkedUserId) {
      if (status === 'suspended') {
        await UserModel.findByIdAndUpdate(linkedUserId, {
          isActive: false,
          refreshTokenHash: null,
        });
      } else if (status === 'approved') {
        await UserModel.findByIdAndUpdate(linkedUserId, { isActive: true });
      }
    }

    await recordAdminAction(adminId, `provider_${status}`, 'provider', provider._id, {
      businessName: provider.businessName || provider.ownerName,
      reason: reason || undefined,
    });

    const refreshed = await ProviderModel.findById(providerId).populate(
      'userId',
      'firstName lastName email mobile role isActive'
    );
    return formatAdminProvider(refreshed);
  }

  async function approveProvider(adminId, providerId) {
    return setProviderVerification(adminId, providerId, 'approved');
  }

  async function rejectProvider(adminId, providerId, reason) {
    const trimmed = String(reason || '').trim();
    if (!trimmed) {
      throw createHttpError(400, 'A rejection reason is required.');
    }
    return setProviderVerification(adminId, providerId, 'rejected', trimmed);
  }

  async function suspendProvider(adminId, providerId, reason) {
    const trimmed =
      String(reason || '').trim() ||
      'Suspended for fraudulent or policy-violating activity.';
    return setProviderVerification(adminId, providerId, 'suspended', trimmed);
  }

  async function verifyProviderDocument(
    adminId,
    providerId,
    { documentId, group, index, verified }
  ) {
    const { ProviderModel } = resolveDeps();
    const provider = await ProviderModel.findById(providerId);
    if (!provider) {
      throw createHttpError(404, 'Provider not found.');
    }

    let resolvedGroup = group;
    let resolvedIndex = Number(index);
    if ((!resolvedGroup || Number.isNaN(resolvedIndex)) && typeof documentId === 'string') {
      const [parsedGroup, parsedIdx] = documentId.split(':');
      resolvedGroup = parsedGroup;
      resolvedIndex = Number(parsedIdx);
    }

    const bucketKey =
      resolvedGroup === 'business' ? 'businessDocuments' : 'identityDocuments';
    const docs = provider.verification?.[bucketKey];
    if (
      !Array.isArray(docs) ||
      Number.isNaN(resolvedIndex) ||
      resolvedIndex < 0 ||
      resolvedIndex >= docs.length
    ) {
      throw createHttpError(404, 'Verification document not found.');
    }

    docs[resolvedIndex].verified = Boolean(verified);
    provider.markModified(`verification.${bucketKey}`);
    await provider.save();

    await recordAdminAction(adminId, 'verify_document', 'provider', provider._id, {
      documentId: `${resolvedGroup}:${resolvedIndex}`,
      verified: Boolean(verified),
    });

    const refreshed = await ProviderModel.findById(providerId).populate(
      'userId',
      'firstName lastName email mobile role isActive'
    );
    return formatAdminProvider(refreshed);
  }

  async function listCategories() {
    const { CategoryModel } = resolveDeps();
    return CategoryModel.find().sort({ name: 1 });
  }

  async function createCategory(adminId, payload = {}) {
    const { CategoryModel } = resolveDeps();
    const name = String(payload.name || '').trim();
    if (!name) {
      throw createHttpError(400, 'Category name is required.');
    }

    const existing = await CategoryModel.findOne({
      name: new RegExp(`^${escapeRegex(name)}$`, 'i'),
    });
    if (existing) {
      throw createHttpError(409, 'A category with this name already exists.');
    }

    const category = await CategoryModel.create({
      name,
      description: String(payload.description || '').trim(),
      icon: String(payload.icon || 'other').trim() || 'other',
      services: parseServices(payload.services),
      isActive: payload.isActive !== false,
    });

    await recordAdminAction(adminId, 'create_category', 'category', category._id, {
      name: category.name,
    });
    return category;
  }

  async function updateCategory(adminId, categoryId, payload = {}) {
    const { CategoryModel } = resolveDeps();
    const category = await CategoryModel.findById(categoryId);
    if (!category) {
      throw createHttpError(404, 'Category not found.');
    }

    if (payload.name !== undefined) {
      const trimmedName = String(payload.name).trim();
      if (!trimmedName) {
        throw createHttpError(400, 'Category name cannot be empty.');
      }
      category.name = trimmedName;
    }
    if (payload.description !== undefined) {
      category.description = String(payload.description).trim();
    }
    if (payload.icon !== undefined) {
      category.icon = String(payload.icon).trim() || 'other';
    }
    if (payload.services !== undefined) {
      category.services = parseServices(payload.services);
    }
    if (payload.isActive !== undefined) {
      category.isActive = Boolean(payload.isActive);
    }

    await category.save();
    await recordAdminAction(adminId, 'update_category', 'category', category._id, {
      name: category.name,
    });
    return category;
  }

  async function deleteCategory(adminId, categoryId) {
    const { CategoryModel, ServiceModel, getBookingsCollection } = resolveDeps();
    const category = await CategoryModel.findById(categoryId);
    if (!category) {
      throw createHttpError(404, 'Category not found.');
    }

    const bookingsCol = getBookingsCollection();
    const nameRegex = new RegExp(`^${escapeRegex(category.name)}$`, 'i');
    const [serviceCount, bookingCount] = await Promise.all([
      ServiceModel.countDocuments({
        $or: [{ category: category.name }, { categoryId: category._id }],
      }),
      bookingsCol
        ? bookingsCol.countDocuments({
            $or: [{ serviceCategory: nameRegex }, { category: category._id }],
          })
        : Promise.resolve(0),
    ]);

    if (serviceCount > 0 || bookingCount > 0) {
      throw createHttpError(
        409,
        `Category is in use by ${serviceCount} service(s) and ${bookingCount} booking(s).`
      );
    }

    await CategoryModel.findByIdAndDelete(categoryId);
    await recordAdminAction(adminId, 'delete_category', 'category', category._id, {
      name: category.name,
    });
    return { id: categoryId, name: category.name };
  }

  async function listBookings(query = {}) {
    const { UserModel, getBookingsCollection } = resolveDeps();
    const { page, limit, skip } = parsePagination(query);
    const bookingsCol = getBookingsCollection();
    if (!bookingsCol) {
      return { items: [], meta: paginationMeta(0, page, limit) };
    }

    const andConditions = [];
    if (query.status) {
      const statusText = String(query.status).trim().replace(/_/g, '[\\s_]+');
      andConditions.push({ status: new RegExp(`^${statusText}$`, 'i') });
    }
    if (query.emergency === 'true') {
      andConditions.push({
        $or: [
          { isEmergency: true },
          { isEmergencyBroadcast: true },
          { bookingType: { $regex: /emergency/i } },
        ],
      });
    } else if (query.emergency === 'false') {
      andConditions.push({
        isEmergency: { $ne: true },
        isEmergencyBroadcast: { $ne: true },
      });
    }
    if (query.dispute === 'true') {
      andConditions.push({ hasDispute: true });
    }
    if (query.city) {
      const cityRegex = new RegExp(escapeRegex(String(query.city).trim()), 'i');
      andConditions.push({
        $or: [
          { 'serviceLocation.city': cityRegex },
          { 'addressSnapshot.city': cityRegex },
          { city: cityRegex },
        ],
      });
    }
    if (query.search) {
      const q = new RegExp(escapeRegex(String(query.search).trim()), 'i');
      andConditions.push({
        $or: [
          { bookingId: q },
          { bookingReference: q },
          { referenceId: q },
          { serviceName: q },
          { serviceCategory: q },
          { customerName: q },
          { providerName: q },
          { 'serviceLocation.city': q },
          { 'addressSnapshot.city': q },
          { city: q },
        ],
      });
    }

    const filter = andConditions.length > 0 ? { $and: andConditions } : {};

    const [docs, total] = await Promise.all([
      bookingsCol
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .toArray(),
      bookingsCol.countDocuments(filter),
    ]);

    const customerObjectIds = docs
      .map((d) => d.customer)
      .filter((id) => mongoose.isValidObjectId(id));
    const users = customerObjectIds.length
      ? await UserModel.find({ _id: { $in: customerObjectIds } }).select(
          'firstName lastName email mobile'
        )
      : [];
    const userMap = {};
    users.forEach((u) => {
      userMap[String(u._id)] = u;
    });

    return {
      items: docs.map((d) => formatAdminBooking(d, userMap)),
      meta: paginationMeta(total, page, limit),
    };
  }

  async function getBookingDetails(bookingId) {
    const { UserModel, getBookingsCollection } = resolveDeps();
    const bookingsCol = getBookingsCollection();
    if (!bookingsCol || !mongoose.isValidObjectId(bookingId)) {
      throw createHttpError(404, 'Booking not found.');
    }

    const doc = await bookingsCol.findOne({
      _id: new mongoose.Types.ObjectId(bookingId),
    });
    if (!doc) {
      throw createHttpError(404, 'Booking not found.');
    }

    const userMap = {};
    if (doc.customer && mongoose.isValidObjectId(doc.customer)) {
      const user = await UserModel.findById(doc.customer).select(
        'firstName lastName email mobile'
      );
      if (user) userMap[String(user._id)] = user;
    }
    return formatAdminBooking(doc, userMap);
  }

  async function resolveBookingDispute(adminId, bookingId, resolution) {
    const { getBookingsCollection } = resolveDeps();
    const trimmed = String(resolution || '').trim();
    if (!trimmed) {
      throw createHttpError(400, 'A dispute resolution note is required.');
    }

    const bookingsCol = getBookingsCollection();
    if (!bookingsCol || !mongoose.isValidObjectId(bookingId)) {
      throw createHttpError(404, 'Booking not found.');
    }

    const objectId = new mongoose.Types.ObjectId(bookingId);
    const result = await bookingsCol.findOneAndUpdate(
      { _id: objectId },
      {
        $set: {
          hasDispute: false,
          disputeResolution: trimmed,
          disputeResolvedAt: new Date(),
          updatedAt: new Date(),
        },
      },
      { returnDocument: 'after' }
    );

    const updated = result?.value || result;
    if (!updated) {
      throw createHttpError(404, 'Booking not found.');
    }

    await recordAdminAction(
      adminId,
      'resolve_booking_dispute',
      'booking',
      bookingId,
      {
        referenceId: updated.bookingId || updated.bookingReference || bookingId,
      }
    );

    return formatAdminBooking(updated);
  }

  const populateComplaint = [
    { path: 'customer', select: 'firstName lastName email mobile' },
    {
      path: 'provider',
      select: 'businessName ownerName city contactNumber email userId',
    },
    { path: 'booking', select: 'bookingReference serviceName status' },
    { path: 'history.admin', select: 'firstName lastName email' },
  ];

  function formatComplaint(doc) {
    const plain = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
    return {
      ...plain,
      customer: plain.customer
        ? formatAdminUser(plain.customer)
        : plain.customerName
          ? { name: plain.customerName, email: plain.customerEmail || '' }
          : null,
      provider: plain.provider
        ? {
            _id: plain.provider._id,
            businessName:
              plain.provider.businessName || plain.provider.ownerName,
            city: plain.provider.city || '',
          }
        : plain.providerName
          ? { businessName: plain.providerName }
          : null,
      history: (plain.history || []).map((entry) => ({
        ...entry,
        admin: entry.admin ? formatAdminUser(entry.admin) : null,
      })),
    };
  }

  async function listComplaints(query = {}) {
    const { ComplaintModel } = resolveDeps();
    const { page, limit, skip } = parsePagination(query);
    const filter = {};

    if (query.status && COMPLAINT_STATUSES.includes(query.status)) {
      filter.status = query.status;
    }
    if (query.search) {
      const q = escapeRegex(String(query.search).trim());
      filter.$or = [
        { subject: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { customerName: { $regex: q, $options: 'i' } },
        { providerName: { $regex: q, $options: 'i' } },
      ];
    }

    const [items, total] = await Promise.all([
      ComplaintModel.find(filter)
        .populate(populateComplaint)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      ComplaintModel.countDocuments(filter),
    ]);

    return {
      items: items.map(formatComplaint),
      meta: paginationMeta(total, page, limit),
    };
  }

  async function getComplaintDetails(complaintId) {
    const { ComplaintModel } = resolveDeps();
    const complaint = await ComplaintModel.findById(complaintId).populate(
      populateComplaint
    );
    if (!complaint) {
      throw createHttpError(404, 'Complaint not found.');
    }
    return formatComplaint(complaint);
  }

  async function createComplaint(adminId, payload = {}) {
    const { ComplaintModel } = resolveDeps();
    const subject = String(payload.subject || '').trim();
    const description = String(payload.description || '').trim();
    if (!subject || !description) {
      throw createHttpError(400, 'Complaint subject and description are required.');
    }

    const complaint = await ComplaintModel.create({
      customer: mongoose.isValidObjectId(payload.customerId)
        ? payload.customerId
        : null,
      customerName: String(payload.customerName || '').trim(),
      customerEmail: String(payload.customerEmail || '').trim(),
      provider: mongoose.isValidObjectId(payload.providerId)
        ? payload.providerId
        : null,
      providerName: String(payload.providerName || '').trim(),
      booking: mongoose.isValidObjectId(payload.bookingId)
        ? payload.bookingId
        : null,
      bookingReference: String(payload.bookingReference || '').trim(),
      subject,
      description,
      status: 'open',
      history: [
        {
          action: 'opened',
          note: 'Complaint logged by administrator.',
          admin: adminId || null,
        },
      ],
    });

    await recordAdminAction(adminId, 'create_complaint', 'complaint', complaint._id);
    return getComplaintDetails(complaint._id);
  }

  async function investigateComplaint(adminId, complaintId, note) {
    const { ComplaintModel } = resolveDeps();
    const complaint = await ComplaintModel.findById(complaintId);
    if (!complaint) {
      throw createHttpError(404, 'Complaint not found.');
    }

    complaint.status = 'investigating';
    complaint.history.push({
      action: 'investigating',
      note: String(note || '').trim() || 'Investigation started.',
      admin: adminId,
    });
    await complaint.save();

    await recordAdminAction(
      adminId,
      'investigate_complaint',
      'complaint',
      complaint._id
    );
    return getComplaintDetails(complaint._id);
  }

  async function resolveComplaint(adminId, complaintId, resolution) {
    const { ComplaintModel } = resolveDeps();
    const trimmed = String(resolution || '').trim();
    if (!trimmed) {
      throw createHttpError(400, 'A resolution note is required.');
    }

    const complaint = await ComplaintModel.findById(complaintId);
    if (!complaint) {
      throw createHttpError(404, 'Complaint not found.');
    }

    complaint.status = 'resolved';
    complaint.resolution = trimmed;
    complaint.history.push({
      action: 'resolved',
      note: trimmed,
      admin: adminId,
    });
    await complaint.save();

    await recordAdminAction(adminId, 'resolve_complaint', 'complaint', complaint._id);
    return getComplaintDetails(complaint._id);
  }

  async function getReports(query = {}) {
    const { UserModel, SearchLogModel, getBookingsCollection } = resolveDeps();
    const { from, to } = parseDateRange(query);
    const dayGroup = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } };
    const bookingsCol = getBookingsCollection();

    const [customerRegs, providerRegs, mostSearched, bookingAgg] =
      await Promise.all([
        UserModel.aggregate([
          { $match: { role: 'customer', createdAt: { $gte: from, $lte: to } } },
          { $group: { _id: dayGroup, count: { $sum: 1 } } },
          { $sort: { _id: 1 } },
        ]),
        UserModel.aggregate([
          { $match: { role: 'provider', createdAt: { $gte: from, $lte: to } } },
          { $group: { _id: dayGroup, count: { $sum: 1 } } },
          { $sort: { _id: 1 } },
        ]),
        SearchLogModel.aggregate([
          { $match: { createdAt: { $gte: from, $lte: to } } },
          { $group: { _id: '$query', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 10 },
        ]),
        bookingsCol
          ? bookingsCol
              .aggregate([
                { $match: { createdAt: { $gte: from, $lte: to } } },
                {
                  $facet: {
                    byStatus: [
                      {
                        $group: {
                          _id: { $toLower: { $ifNull: ['$status', 'pending'] } },
                          count: { $sum: 1 },
                        },
                      },
                    ],
                    byDay: [
                      { $group: { _id: dayGroup, count: { $sum: 1 } } },
                      { $sort: { _id: 1 } },
                    ],
                    emergency: [
                      {
                        $match: {
                          $or: [
                            { isEmergency: true },
                            { isEmergencyBroadcast: true },
                            { bookingType: { $regex: /emergency/i } },
                          ],
                        },
                      },
                      { $count: 'count' },
                    ],
                    popularCategories: [
                      {
                        $group: {
                          _id: {
                            $ifNull: ['$serviceCategory', 'Uncategorized'],
                          },
                          count: { $sum: 1 },
                        },
                      },
                      { $sort: { count: -1 } },
                      { $limit: 8 },
                    ],
                    locationStats: [
                      {
                        $group: {
                          _id: {
                            $ifNull: [
                              '$serviceLocation.city',
                              {
                                $ifNull: ['$addressSnapshot.city', '$city'],
                              },
                            ],
                          },
                          count: { $sum: 1 },
                        },
                      },
                      { $sort: { count: -1 } },
                      { $limit: 10 },
                    ],
                  },
                },
              ])
              .toArray()
          : Promise.resolve([]),
      ]);

    const bFacet = bookingAgg[0] || {};

    return {
      range: { from, to },
      customerRegistrations: fillDays(from, to, customerRegs),
      providerRegistrations: fillDays(from, to, providerRegs),
      bookingStatistics: {
        byStatus: bFacet.byStatus || [],
        byDay: fillDays(from, to, bFacet.byDay || []),
        emergencyCount: bFacet.emergency?.[0]?.count || 0,
      },
      popularCategories: (bFacet.popularCategories || []).map((row) => ({
        name: row._id || 'Uncategorized',
        count: row.count,
      })),
      mostSearched: mostSearched.map((row) => ({
        query: row._id,
        count: row.count,
      })),
      locationStats: (bFacet.locationStats || []).map((row) => ({
        city: row._id || 'Unknown',
        count: row.count,
      })),
    };
  }

  return {
    loginAdmin,
    getDashboardStats,
    listAdminLogs,
    listUsers,
    updateUserStatus,
    updateUserRole,
    listProviders,
    getProviderDetails,
    approveProvider,
    rejectProvider,
    suspendProvider,
    verifyProviderDocument,
    listCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    listBookings,
    getBookingDetails,
    resolveBookingDispute,
    listComplaints,
    getComplaintDetails,
    createComplaint,
    investigateComplaint,
    resolveComplaint,
    getReports,
  };
}

/**
 * Ensures the default platform admin account and initial categories exist in MongoDB
 * without removing existing user, provider, or booking data.
 */
export async function ensureAdminSeedData() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, BCRYPT_SALT_ROUNDS } = getEnv();
  const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, BCRYPT_SALT_ROUNDS);

  const existingAdmin = await User.findOne({ email: ADMIN_EMAIL });
  if (existingAdmin) {
    existingAdmin.role = 'admin';
    existingAdmin.isActive = true;
    existingAdmin.firstName = existingAdmin.firstName || 'Platform';
    existingAdmin.lastName = existingAdmin.lastName || 'Admin';
    existingAdmin.mobile = existingAdmin.mobile || '9000000000';
    existingAdmin.password = hashedPassword;
    await existingAdmin.save();
  } else {
    await User.create({
      firstName: 'Platform',
      lastName: 'Admin',
      email: ADMIN_EMAIL,
      mobile: '9000000000',
      password: hashedPassword,
      role: 'admin',
      isActive: true,
    });
  }

  for (const cat of INITIAL_CATEGORIES) {
    await Category.updateOne(
      { name: cat.name },
      {
        $setOnInsert: {
          name: cat.name,
          icon: cat.icon,
          description: cat.description,
          services: cat.services,
          isActive: true,
        },
      },
      { upsert: true }
    );
  }

  return {
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
  };
}

const adminService = createAdminService();
export default adminService;
