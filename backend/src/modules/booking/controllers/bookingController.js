import fs from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import { AppError, sendSuccess } from '../../../utils/apiResponse.js';
import { generateBookingId } from '../../../utils/generateBookingId.js';
import { emitToBooking, emitToUser } from '../../../utils/socket.js';
import { isCloudinaryConfigured, uploadImageBuffer } from '../../../config/cloudinary.js';
import {
  createBulkNotifications,
  createNotification,
} from '../services/notificationService.js';
import {
  findEligibleNearbyProviders,
  getServicesAndProviders,
} from '../services/integrationService.js';
import {
  CANCELLABLE_STATUSES,
  RESCHEDULABLE_STATUSES,
  validateCreateBookingPayload,
  validateReschedulePayload,
  validateStatusTransition,
} from '../validators/bookingValidator.js';

function buildBookingLookupQuery(idOrRef) {
  if (mongoose.Types.ObjectId.isValid(idOrRef)) {
    return { $or: [{ _id: idOrRef }, { bookingId: idOrRef }] };
  }
  return { bookingId: idOrRef };
}

function parseServiceLocation(raw) {
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    } catch {
      return { address: raw.trim() };
    }
  }
  return raw || {};
}

async function persistUploadedImages(files = []) {
  if (!files || files.length === 0) return [];

  const uploaded = [];
  const uploadDir = path.resolve(process.cwd(), 'uploads');

  if (!isCloudinaryConfigured()) {
    await fs.mkdir(uploadDir, { recursive: true });
  }

  for (const file of files) {
    if (isCloudinaryConfigured()) {
      const res = await uploadImageBuffer(file.buffer, 'nearmate/bookings');
      if (res) {
        uploaded.push({
          url: res.url,
          publicId: res.publicId,
          originalName: file.originalname,
        });
      }
    } else {
      const safeName = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const filePath = path.join(uploadDir, safeName);
      await fs.writeFile(filePath, file.buffer);
      uploaded.push({
        url: `/uploads/${safeName}`,
        publicId: '',
        originalName: file.originalname,
      });
    }
  }

  return uploaded;
}

const STATUS_NOTIFICATION_MAP = {
  Confirmed: {
    type: 'booking_confirmed',
    title: 'Booking Confirmed',
    buildMessage: (b) => `Your booking ${b.bookingId} for ${b.serviceName} has been confirmed.`,
  },
  'On the way': {
    type: 'provider_on_the_way',
    title: 'Provider On the Way',
    buildMessage: (b) => `${b.providerName || 'Your provider'} is on the way for booking ${b.bookingId}.`,
  },
  'In progress': {
    type: 'service_started',
    title: 'Service Started',
    buildMessage: (b) => `Work has started on your booking ${b.bookingId} (${b.serviceName}).`,
  },
  Completed: {
    type: 'service_completed',
    title: 'Service Completed',
    buildMessage: (b) => `Your booking ${b.bookingId} is completed. You can now rate and review the service.`,
  },
};

export async function getCatalog(_req, res, next) {
  try {
    const catalog = await getServicesAndProviders();
    return sendSuccess(res, {
      message: 'Service and provider catalog fetched.',
      data: catalog,
    });
  } catch (err) {
    return next(err);
  }
}

export async function createBooking(req, res, next) {
  try {
    const body = {
      ...req.body,
      serviceLocation: parseServiceLocation(req.body.serviceLocation),
    };

    validateCreateBookingPayload(body);

    const problemImages = await persistUploadedImages(req.files);
    const bookingId = generateBookingId();
    const isEmergency = body.bookingType === 'Emergency Booking';
    const isBroadcast = isEmergency && (!body.providerId || body.broadcastEmergency === 'true' || body.broadcastEmergency === true);

    let eligibleProviderIds = [];
    if (isBroadcast) {
      const nearbyProviders = await findEligibleNearbyProviders({
        serviceCategory: body.serviceCategory,
        coordinates: body.serviceLocation?.coordinates,
      });
      eligibleProviderIds = nearbyProviders.map((p) => String(p.id));
      if (body.providerId) {
        eligibleProviderIds = [...new Set([String(body.providerId), ...eligibleProviderIds])];
      }
    }

    const booking = await Booking.create({
      bookingId,
      customerId: req.user.id,
      customerName: body.customerName || req.user.name || 'Customer',
      customerPhone: body.customerPhone || req.user.phone || '',
      customerEmail: body.customerEmail || req.user.email || '',
      providerId: isBroadcast ? null : String(body.providerId),
      providerName: isBroadcast ? '' : body.providerName || '',
      providerPhone: isBroadcast ? '' : body.providerPhone || '',
      providerWhatsapp: isBroadcast ? '' : body.providerWhatsapp || '',
      providerRating: isBroadcast ? 0 : Number(body.providerRating || 0),
      eligibleProviderIds,
      isEmergencyBroadcast: isBroadcast,
      serviceId: String(body.serviceId),
      serviceName: String(body.serviceName).trim(),
      serviceCategory: String(body.serviceCategory || '').trim(),
      servicePrice: Number(body.servicePrice || 0),
      bookingType: body.bookingType,
      problemDescription: String(body.problemDescription).trim(),
      problemImages,
      serviceLocation: body.serviceLocation,
      scheduledDate: body.scheduledDate || '',
      scheduledTime: body.scheduledTime || '',
      status: 'Pending',
      statusHistory: [
        {
          status: 'Pending',
          changedBy: req.user.id,
          changedByRole: 'customer',
          note: isBroadcast
            ? `Emergency request broadcasted to ${eligibleProviderIds.length} nearby providers.`
            : 'Booking request submitted by customer.',
          timestamp: new Date(),
        },
      ],
    });

    if (isBroadcast && eligibleProviderIds.length > 0) {
      await createBulkNotifications(eligibleProviderIds, {
        bookingId: booking.bookingId,
        title: 'Emergency Service Request Nearby',
        message: `Urgent ${booking.serviceName} request (${booking.bookingId}) near ${booking.serviceLocation.address}. First provider to accept gets assigned.`,
        type: 'emergency_broadcast',
        metadata: { bookingId: booking.bookingId, serviceCategory: booking.serviceCategory },
      });

      eligibleProviderIds.forEach((pid) => {
        emitToUser(pid, 'booking:emergency', booking);
      });
    } else if (booking.providerId) {
      await createNotification({
        userId: booking.providerId,
        bookingId: booking.bookingId,
        title: 'New Booking Request',
        message: `${booking.customerName} requested ${booking.serviceName} (${booking.bookingId}).`,
        type: 'new_booking_request',
        metadata: { bookingType: booking.bookingType },
      });
      emitToUser(booking.providerId, 'booking:new', booking);
    }

    return sendSuccess(res, {
      statusCode: 201,
      message: isBroadcast
        ? `Emergency booking ${booking.bookingId} broadcasted to nearby providers.`
        : `Booking ${booking.bookingId} submitted successfully.`,
      data: booking,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMyBookings(req, res, next) {
  try {
    const { status, bookingType, search, sort = 'newest' } = req.query;
    const filter = { customerId: req.user.id };

    if (status && status !== 'All') {
      filter.status = status;
    }
    if (bookingType && bookingType !== 'All') {
      filter.bookingType = bookingType;
    }
    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim(), 'i');
      filter.$or = [
        { bookingId: regex },
        { serviceName: regex },
        { providerName: regex },
        { 'serviceLocation.address': regex },
      ];
    }

    const sortOrder = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
    const [bookings, allCustomerBookings] = await Promise.all([
      Booking.find(filter).sort(sortOrder),
      Booking.find({ customerId: req.user.id }).select('status'),
    ]);

    const summary = {
      total: allCustomerBookings.length,
      pending: allCustomerBookings.filter((b) => b.status === 'Pending').length,
      active: allCustomerBookings.filter((b) =>
        ['Accepted', 'Confirmed', 'On the way', 'In progress'].includes(b.status)
      ).length,
      completed: allCustomerBookings.filter((b) => b.status === 'Completed').length,
      cancelled: allCustomerBookings.filter((b) =>
        ['Cancelled', 'Rejected'].includes(b.status)
      ).length,
    };

    return sendSuccess(res, {
      message: 'Customer bookings fetched.',
      data: { bookings, summary },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getProviderBookings(req, res, next) {
  try {
    const providerId = req.user.id;
    const { status, bookingType, search, sort = 'newest' } = req.query;

    const ownershipFilter = {
      $or: [
        { providerId },
        { isEmergencyBroadcast: true, status: 'Pending', providerId: null, eligibleProviderIds: providerId },
      ],
    };

    const filter = { ...ownershipFilter };
    if (status && status !== 'All') {
      filter.status = status;
    }
    if (bookingType && bookingType !== 'All') {
      filter.bookingType = bookingType;
    }
    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim(), 'i');
      filter.$and = [
        ownershipFilter,
        {
          $or: [
            { bookingId: regex },
            { serviceName: regex },
            { customerName: regex },
            { 'serviceLocation.address': regex },
          ],
        },
      ];
      delete filter.$or;
    }

    const sortOrder = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
    const [bookings, allProviderBookings] = await Promise.all([
      Booking.find(filter).sort(sortOrder),
      Booking.find(ownershipFilter).select('status'),
    ]);

    const summary = {
      newRequests: allProviderBookings.filter((b) => b.status === 'Pending').length,
      accepted: allProviderBookings.filter((b) => ['Accepted', 'Confirmed'].includes(b.status)).length,
      active: allProviderBookings.filter((b) => ['On the way', 'In progress'].includes(b.status)).length,
      completed: allProviderBookings.filter((b) => b.status === 'Completed').length,
      rejected: allProviderBookings.filter((b) => b.status === 'Rejected').length,
    };

    return sendSuccess(res, {
      message: 'Provider bookings fetched.',
      data: { bookings, summary },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getBookingById(req, res, next) {
  try {
    const booking = await Booking.findOne(buildBookingLookupQuery(req.params.id));
    if (!booking) {
      throw new AppError('Booking not found.', 404);
    }

    const userId = req.user.id;
    const isCustomer = booking.customerId === userId;
    const isAssignedProvider = booking.providerId === userId;
    const isEligibleEmergencyProvider =
      booking.isEmergencyBroadcast &&
      booking.status === 'Pending' &&
      booking.eligibleProviderIds.includes(userId);
    const isAdmin = req.user.role === 'admin';

    if (!isCustomer && !isAssignedProvider && !isEligibleEmergencyProvider && !isAdmin) {
      throw new AppError('You are not authorized to view this booking.', 403);
    }

    return sendSuccess(res, {
      message: 'Booking details fetched.',
      data: booking,
    });
  } catch (err) {
    return next(err);
  }
}

export async function acceptBooking(req, res, next) {
  try {
    const providerId = req.user.id;
    const lookup = buildBookingLookupQuery(req.params.id);

    const existing = await Booking.findOne(lookup);
    if (!existing) {
      throw new AppError('Booking not found.', 404);
    }

    // Atomic update ensures only one eligible provider can claim an emergency broadcast
    const updated = await Booking.findOneAndUpdate(
      {
        _id: existing._id,
        status: 'Pending',
        $or: [
          { providerId },
          {
            isEmergencyBroadcast: true,
            providerId: null,
            eligibleProviderIds: providerId,
          },
        ],
      },
      {
        $set: {
          providerId,
          providerName: req.body.providerName || existing.providerName || req.user.name || 'Service Provider',
          providerPhone: req.body.providerPhone || existing.providerPhone || req.user.phone || '',
          providerWhatsapp: req.body.providerWhatsapp || existing.providerWhatsapp || '',
          status: 'Accepted',
        },
        $push: {
          statusHistory: {
            status: 'Accepted',
            changedBy: providerId,
            changedByRole: 'provider',
            note: existing.isEmergencyBroadcast
              ? 'Emergency request accepted by nearby provider.'
              : 'Booking request accepted by provider.',
            timestamp: new Date(),
          },
        },
      },
      { new: true }
    );

    if (!updated) {
      if (existing.isEmergencyBroadcast && existing.providerId && existing.providerId !== providerId) {
        throw new AppError('This emergency request has already been accepted by another provider.', 409);
      }
      if (existing.providerId && existing.providerId !== providerId) {
        throw new AppError('You are not authorized to accept this booking.', 403);
      }
      throw new AppError(`Booking cannot be accepted in its current status (${existing.status}).`, 400);
    }

    await createNotification({
      userId: updated.customerId,
      bookingId: updated.bookingId,
      title: updated.isEmergencyBroadcast ? 'Emergency Request Accepted' : 'Booking Accepted',
      message: `${updated.providerName} accepted your ${updated.serviceName} request (${updated.bookingId}).`,
      type: updated.isEmergencyBroadcast ? 'emergency_request_accepted' : 'booking_accepted',
    });

    emitToBooking(updated.bookingId, 'booking:updated', updated);
    emitToUser(updated.customerId, 'booking:updated', updated);

    if (updated.isEmergencyBroadcast) {
      updated.eligibleProviderIds
        .filter((pid) => pid !== providerId)
        .forEach((pid) => {
          emitToUser(pid, 'booking:emergency_claimed', { bookingId: updated.bookingId });
        });
    }

    return sendSuccess(res, {
      message: `Booking ${updated.bookingId} accepted.`,
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function rejectBooking(req, res, next) {
  try {
    const providerId = req.user.id;
    const reason = String(req.body.rejectionReason || req.body.reason || '').trim();
    if (!reason) {
      throw new AppError('Please provide a rejection reason.', 400);
    }

    const booking = await Booking.findOne(buildBookingLookupQuery(req.params.id));
    if (!booking) {
      throw new AppError('Booking not found.', 404);
    }
    if (booking.providerId !== providerId) {
      throw new AppError('You are not authorized to reject this booking.', 403);
    }
    if (booking.status !== 'Pending') {
      throw new AppError(`Only Pending bookings can be rejected (current status: ${booking.status}).`, 400);
    }

    booking.status = 'Rejected';
    booking.rejectionReason = reason;
    booking.statusHistory.push({
      status: 'Rejected',
      changedBy: providerId,
      changedByRole: 'provider',
      note: `Rejected: ${reason}`,
      timestamp: new Date(),
    });
    await booking.save();

    await createNotification({
      userId: booking.customerId,
      bookingId: booking.bookingId,
      title: 'Booking Rejected',
      message: `Your booking ${booking.bookingId} was declined. Reason: ${reason}`,
      type: 'booking_rejected',
    });

    emitToBooking(booking.bookingId, 'booking:updated', booking);
    emitToUser(booking.customerId, 'booking:updated', booking);

    return sendSuccess(res, {
      message: `Booking ${booking.bookingId} rejected.`,
      data: booking,
    });
  } catch (err) {
    return next(err);
  }
}

export async function cancelBooking(req, res, next) {
  try {
    const userId = req.user.id;
    const reason = String(req.body.cancellationReason || req.body.reason || 'Cancelled by customer').trim();

    const booking = await Booking.findOne(buildBookingLookupQuery(req.params.id));
    if (!booking) {
      throw new AppError('Booking not found.', 404);
    }
    if (booking.customerId !== userId && booking.providerId !== userId && req.user.role !== 'admin') {
      throw new AppError('You are not authorized to cancel this booking.', 403);
    }
    if (!CANCELLABLE_STATUSES.includes(booking.status)) {
      throw new AppError(
        `Bookings in "${booking.status}" status cannot be cancelled.`,
        400
      );
    }

    booking.status = 'Cancelled';
    booking.cancellationReason = reason;
    booking.statusHistory.push({
      status: 'Cancelled',
      changedBy: userId,
      changedByRole: req.user.role,
      note: `Cancelled: ${reason}`,
      timestamp: new Date(),
    });
    await booking.save();

    const notifyTarget = booking.customerId === userId ? booking.providerId : booking.customerId;
    if (notifyTarget) {
      await createNotification({
        userId: notifyTarget,
        bookingId: booking.bookingId,
        title: 'Booking Cancelled',
        message: `Booking ${booking.bookingId} (${booking.serviceName}) was cancelled. Reason: ${reason}`,
        type: 'booking_cancelled',
      });
      emitToUser(notifyTarget, 'booking:updated', booking);
    }

    emitToBooking(booking.bookingId, 'booking:updated', booking);

    return sendSuccess(res, {
      message: `Booking ${booking.bookingId} cancelled.`,
      data: booking,
    });
  } catch (err) {
    return next(err);
  }
}

export async function rescheduleBooking(req, res, next) {
  try {
    const userId = req.user.id;
    const { scheduledDate, scheduledTime, reason = '' } = req.body;
    validateReschedulePayload({ scheduledDate, scheduledTime });

    const booking = await Booking.findOne(buildBookingLookupQuery(req.params.id));
    if (!booking) {
      throw new AppError('Booking not found.', 404);
    }
    if (booking.customerId !== userId) {
      throw new AppError('Only the customer who created this booking can reschedule it.', 403);
    }
    if (!RESCHEDULABLE_STATUSES.includes(booking.status)) {
      throw new AppError(
        `Bookings in "${booking.status}" status cannot be rescheduled.`,
        400
      );
    }

    booking.scheduledDate = scheduledDate;
    booking.scheduledTime = scheduledTime;
    booking.rescheduleInfo = {
      requestedDate: scheduledDate,
      requestedTime: scheduledTime,
      reason: String(reason).trim(),
      status: 'PendingProviderConfirmation',
      requestedAt: new Date(),
    };
    if (booking.status === 'Confirmed') {
      booking.status = 'Accepted';
    }
    booking.statusHistory.push({
      status: booking.status,
      changedBy: userId,
      changedByRole: 'customer',
      note: `Rescheduled to ${scheduledDate} at ${scheduledTime}${reason ? ` (${reason})` : ''}. Awaiting provider confirmation.`,
      timestamp: new Date(),
    });
    await booking.save();

    if (booking.providerId) {
      await createNotification({
        userId: booking.providerId,
        bookingId: booking.bookingId,
        title: 'Booking Reschedule Requested',
        message: `${booking.customerName} requested to reschedule ${booking.bookingId} to ${scheduledDate} at ${scheduledTime}.`,
        type: 'booking_rescheduled',
      });
      emitToUser(booking.providerId, 'booking:updated', booking);
    }

    emitToBooking(booking.bookingId, 'booking:updated', booking);

    return sendSuccess(res, {
      message: `Booking ${booking.bookingId} rescheduled. Provider notified for confirmation.`,
      data: booking,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateBookingStatus(req, res, next) {
  try {
    const providerId = req.user.id;
    const { status, note = '' } = req.body;

    const booking = await Booking.findOne(buildBookingLookupQuery(req.params.id));
    if (!booking) {
      throw new AppError('Booking not found.', 404);
    }
    if (booking.providerId !== providerId && req.user.role !== 'admin') {
      throw new AppError('You are not authorized to update this booking status.', 403);
    }

    validateStatusTransition(booking.status, status);

    booking.status = status;
    if (status === 'Confirmed' && booking.rescheduleInfo?.status === 'PendingProviderConfirmation') {
      booking.rescheduleInfo.status = 'Approved';
    }

    booking.statusHistory.push({
      status,
      changedBy: providerId,
      changedByRole: req.user.role,
      note: String(note || `Status updated to ${status}`).trim(),
      timestamp: new Date(),
    });
    await booking.save();

    const notifTemplate = STATUS_NOTIFICATION_MAP[status];
    if (notifTemplate) {
      await createNotification({
        userId: booking.customerId,
        bookingId: booking.bookingId,
        title: notifTemplate.title,
        message: notifTemplate.buildMessage(booking),
        type: notifTemplate.type,
      });
    }

    emitToBooking(booking.bookingId, 'booking:updated', booking);
    emitToUser(booking.customerId, 'booking:updated', booking);

    return sendSuccess(res, {
      message: `Booking ${booking.bookingId} updated to "${status}".`,
      data: booking,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAllBookingsForAdmin(req, res, next) {
  try {
    const { status, bookingType, page = 1, limit = 25 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (bookingType) filter.bookingType = bookingType;

    const skip = (Math.max(Number(page), 1) - 1) * Math.min(Number(limit), 100);
    const [bookings, total] = await Promise.all([
      Booking.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Math.min(Number(limit), 100)),
      Booking.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      message: 'Admin bookings fetched.',
      data: bookings,
      meta: { total, page: Number(page), limit: Number(limit) },
    });
  } catch (err) {
    return next(err);
  }
}
