import { generateBookingId } from '../../../utils/generateBookingId.js';
import { emitToBooking, emitToUser } from '../../../utils/socket.js';
import {
  CANCELLABLE_STATUSES,
  RESCHEDULABLE_STATUSES,
  validateCreateBookingPayload,
  validateReschedulePayload,
  validateStatusTransition,
} from '../validators/bookingValidator.js';
import { AppError } from '../../../utils/apiResponse.js';

const now = Date.now();

const store = {
  bookings: [
    {
      _id: 'demo-bk-1',
      bookingId: 'NM-20261212-DEMO01',
      customerId: 'cust-001',
      customerName: 'Ananya Krishnan',
      customerPhone: '+919876501234',
      customerEmail: 'ananya@nearmate.app',
      providerId: 'prov-101',
      providerName: 'Sri Murugan Auto & Bike Care',
      providerPhone: '+919876543210',
      providerWhatsapp: '919876543210',
      providerRating: 4.8,
      eligibleProviderIds: [],
      isEmergencyBroadcast: false,
      serviceId: 'srv-mech-01',
      serviceName: 'Bike Breakdown & Puncture Repair',
      serviceCategory: 'Vehicle Services',
      servicePrice: 250,
      bookingType: 'Instant Booking',
      problemDescription: 'Rear tyre punctured near Peelamedu bus stop. Need roadside tube replacement.',
      problemImages: [],
      serviceLocation: {
        address: '42 Avinashi Road, Peelamedu',
        landmark: 'Near PSG Tech Gate',
        city: 'Coimbatore',
        pincode: '641004',
      },
      scheduledDate: '',
      scheduledTime: '',
      status: 'On the way',
      rejectionReason: '',
      cancellationReason: '',
      rescheduleInfo: { status: 'None' },
      statusHistory: [
        {
          status: 'Pending',
          changedBy: 'cust-001',
          changedByRole: 'customer',
          note: 'Booking request submitted by customer.',
          timestamp: new Date(now - 45 * 60000).toISOString(),
        },
        {
          status: 'Accepted',
          changedBy: 'prov-101',
          changedByRole: 'provider',
          note: 'Booking request accepted by provider.',
          timestamp: new Date(now - 38 * 60000).toISOString(),
        },
        {
          status: 'Confirmed',
          changedBy: 'prov-101',
          changedByRole: 'provider',
          note: 'Confirmed with mobile puncture kit.',
          timestamp: new Date(now - 30 * 60000).toISOString(),
        },
        {
          status: 'On the way',
          changedBy: 'prov-101',
          changedByRole: 'provider',
          note: 'Technician left shop — 1.4 km away.',
          timestamp: new Date(now - 10 * 60000).toISOString(),
        },
      ],
      createdAt: new Date(now - 45 * 60000).toISOString(),
      updatedAt: new Date(now - 10 * 60000).toISOString(),
    },
    {
      _id: 'demo-bk-2',
      bookingId: 'NM-20261212-DEMO02',
      customerId: 'cust-001',
      customerName: 'Ananya Krishnan',
      customerPhone: '+919876501234',
      customerEmail: 'ananya@nearmate.app',
      providerId: 'prov-102',
      providerName: 'QuickFix Plumbing Solutions',
      providerPhone: '+919845012345',
      providerWhatsapp: '919845012345',
      providerRating: 4.6,
      eligibleProviderIds: [],
      isEmergencyBroadcast: false,
      serviceId: 'srv-plumb-01',
      serviceName: 'Pipe Leak & Tap Repair',
      serviceCategory: 'Plumbing',
      servicePrice: 300,
      bookingType: 'Scheduled Booking',
      problemDescription: 'Kitchen sink under-counter PVC elbow joint is leaking.',
      problemImages: [],
      serviceLocation: {
        address: '18 Cross Cut Road, Gandhipuram',
        landmark: 'Opposite City Centre',
        city: 'Coimbatore',
        pincode: '641012',
      },
      scheduledDate: '2026-12-15',
      scheduledTime: '11:00',
      status: 'Pending',
      rejectionReason: '',
      cancellationReason: '',
      rescheduleInfo: { status: 'None' },
      statusHistory: [
        {
          status: 'Pending',
          changedBy: 'cust-001',
          changedByRole: 'customer',
          note: 'Scheduled booking submitted.',
          timestamp: new Date(now - 120 * 60000).toISOString(),
        },
      ],
      createdAt: new Date(now - 120 * 60000).toISOString(),
      updatedAt: new Date(now - 120 * 60000).toISOString(),
    },
    {
      _id: 'demo-bk-3',
      bookingId: 'NM-20261212-DEMO03',
      customerId: 'cust-001',
      customerName: 'Ananya Krishnan',
      customerPhone: '+919876501234',
      customerEmail: 'ananya@nearmate.app',
      providerId: 'prov-101',
      providerName: 'Sri Murugan Auto & Bike Care',
      providerPhone: '+919876543210',
      providerWhatsapp: '919876543210',
      providerRating: 4.8,
      eligibleProviderIds: [],
      isEmergencyBroadcast: false,
      serviceId: 'srv-mech-02',
      serviceName: 'Car Jumpstart & Engine Diagnostics',
      serviceCategory: 'Vehicle Services',
      servicePrice: 550,
      bookingType: 'Instant Booking',
      problemDescription: 'Car battery drained after headlights left on overnight.',
      problemImages: [],
      serviceLocation: {
        address: '75 Race Course Road',
        landmark: 'Near Cosmopolitan Club',
        city: 'Coimbatore',
        pincode: '641018',
      },
      scheduledDate: '',
      scheduledTime: '',
      status: 'Completed',
      rejectionReason: '',
      cancellationReason: '',
      rescheduleInfo: { status: 'None' },
      statusHistory: [
        {
          status: 'Pending',
          changedBy: 'cust-001',
          changedByRole: 'customer',
          note: 'Booking submitted.',
          timestamp: new Date(now - 24 * 3600000).toISOString(),
        },
        {
          status: 'Completed',
          changedBy: 'prov-101',
          changedByRole: 'provider',
          note: 'Battery jumpstarted and alternator tested.',
          timestamp: new Date(now - 22 * 3600000).toISOString(),
        },
      ],
      createdAt: new Date(now - 24 * 3600000).toISOString(),
      updatedAt: new Date(now - 22 * 3600000).toISOString(),
    },
  ],
  messages: [
    {
      _id: 'demo-msg-1',
      bookingId: 'NM-20261212-DEMO01',
      senderId: 'cust-001',
      senderName: 'Ananya Krishnan',
      senderRole: 'customer',
      receiverId: 'prov-101',
      message: 'Hi Karthik, I am waiting near the PSG Tech main gate.',
      readStatus: true,
      createdAt: new Date(now - 15 * 60000).toISOString(),
    },
    {
      _id: 'demo-msg-2',
      bookingId: 'NM-20261212-DEMO01',
      senderId: 'prov-101',
      senderName: 'Karthik Rajan',
      senderRole: 'provider',
      receiverId: 'cust-001',
      message: 'Got it! I am on Avinashi Road and will reach in 5 minutes.',
      readStatus: false,
      createdAt: new Date(now - 9 * 60000).toISOString(),
    },
  ],
  notifications: [
    {
      _id: 'demo-notif-1',
      userId: 'cust-001',
      bookingId: 'NM-20261212-DEMO01',
      title: 'Provider On the Way',
      message: 'Sri Murugan Auto & Bike Care is on the way for booking NM-20261212-DEMO01.',
      type: 'provider_on_the_way',
      isRead: false,
      createdAt: new Date(now - 10 * 60000).toISOString(),
    },
    {
      _id: 'demo-notif-2',
      userId: 'cust-001',
      bookingId: 'NM-20261212-DEMO03',
      title: 'Service Completed',
      message: 'Your booking NM-20261212-DEMO03 is completed. You can now rate and review the service.',
      type: 'service_completed',
      isRead: true,
      createdAt: new Date(now - 22 * 3600000).toISOString(),
    },
    {
      _id: 'demo-notif-3',
      userId: 'prov-101',
      bookingId: 'NM-20261212-DEMO01',
      title: 'New message on NM-20261212-DEMO01',
      message: 'Ananya Krishnan: Hi Karthik, I am waiting near the PSG Tech main gate.',
      type: 'new_chat_message',
      isRead: false,
      createdAt: new Date(now - 15 * 60000).toISOString(),
    },
  ],
  reviews: [],
};

function addNotification({ userId, bookingId = '', title, message, type }) {
  if (!userId) return null;
  const notif = {
    _id: `demo-notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    userId: String(userId),
    bookingId: String(bookingId),
    title,
    message,
    type,
    isRead: false,
    createdAt: new Date().toISOString(),
  };
  store.notifications.unshift(notif);
  emitToUser(userId, 'notification:new', notif);
  return notif;
}

function findBooking(idOrRef) {
  return store.bookings.find((b) => b.bookingId === idOrRef || b._id === idOrRef);
}

function parseLocation(raw) {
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

export const devBookingHandlers = {
  createBooking(req) {
    const body = { ...req.body, serviceLocation: parseLocation(req.body.serviceLocation) };
    validateCreateBookingPayload(body);

    const bookingId = generateBookingId();
    const isEmergency = body.bookingType === 'Emergency Booking';
    const isBroadcast = isEmergency && (!body.providerId || body.broadcastEmergency === 'true' || body.broadcastEmergency === true);
    const eligibleProviderIds = isBroadcast ? ['prov-101', 'prov-102', 'prov-103'] : [];

    const images = (req.files || []).map((f) => ({
      url: `data:${f.mimetype};base64,${f.buffer.toString('base64')}`,
      originalName: f.originalname,
    }));

    const booking = {
      _id: `demo-${Date.now()}`,
      bookingId,
      customerId: req.user.id,
      customerName: body.customerName || req.user.name || 'Customer',
      customerPhone: body.customerPhone || req.user.phone || '',
      customerEmail: body.customerEmail || req.user.email || '',
      providerId: isBroadcast ? null : String(body.providerId),
      providerName: isBroadcast ? '' : body.providerName || 'Assigned Provider',
      providerPhone: isBroadcast ? '' : body.providerPhone || '+919876543210',
      providerWhatsapp: isBroadcast ? '' : body.providerWhatsapp || '919876543210',
      providerRating: isBroadcast ? 0 : Number(body.providerRating || 4.7),
      eligibleProviderIds,
      isEmergencyBroadcast: isBroadcast,
      serviceId: String(body.serviceId),
      serviceName: String(body.serviceName).trim(),
      serviceCategory: String(body.serviceCategory || ''),
      servicePrice: Number(body.servicePrice || 0),
      bookingType: body.bookingType,
      problemDescription: String(body.problemDescription).trim(),
      problemImages: images,
      serviceLocation: body.serviceLocation,
      scheduledDate: body.scheduledDate || '',
      scheduledTime: body.scheduledTime || '',
      status: 'Pending',
      rejectionReason: '',
      cancellationReason: '',
      rescheduleInfo: { status: 'None' },
      statusHistory: [
        {
          status: 'Pending',
          changedBy: req.user.id,
          changedByRole: 'customer',
          note: isBroadcast
            ? `Emergency request broadcasted to ${eligibleProviderIds.length} nearby providers.`
            : 'Booking request submitted by customer.',
          timestamp: new Date().toISOString(),
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    store.bookings.unshift(booking);

    if (isBroadcast) {
      eligibleProviderIds.forEach((pid) => {
        addNotification({
          userId: pid,
          bookingId,
          title: 'Emergency Service Request Nearby',
          message: `Urgent ${booking.serviceName} (${bookingId}) near ${booking.serviceLocation.address}.`,
          type: 'emergency_broadcast',
        });
        emitToUser(pid, 'booking:emergency', booking);
      });
    } else if (booking.providerId) {
      addNotification({
        userId: booking.providerId,
        bookingId,
        title: 'New Booking Request',
        message: `${booking.customerName} requested ${booking.serviceName} (${bookingId}).`,
        type: 'new_booking_request',
      });
      emitToUser(booking.providerId, 'booking:new', booking);
    }

    return { statusCode: 201, message: `Booking ${bookingId} submitted successfully (Demo Store).`, data: booking };
  },

  getMyBookings(req) {
    const { status, bookingType, search, sort = 'newest' } = req.query;
    const all = store.bookings.filter((b) => b.customerId === req.user.id);
    let list = [...all];
    if (status && status !== 'All') list = list.filter((b) => b.status === status);
    if (bookingType && bookingType !== 'All') list = list.filter((b) => b.bookingType === bookingType);
    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      list = list.filter(
        (b) =>
          b.bookingId.toLowerCase().includes(q) ||
          b.serviceName.toLowerCase().includes(q) ||
          (b.providerName || '').toLowerCase().includes(q) ||
          (b.serviceLocation?.address || '').toLowerCase().includes(q)
      );
    }
    list.sort((a, b) =>
      sort === 'oldest'
        ? new Date(a.createdAt) - new Date(b.createdAt)
        : new Date(b.createdAt) - new Date(a.createdAt)
    );
    const summary = {
      total: all.length,
      pending: all.filter((b) => b.status === 'Pending').length,
      active: all.filter((b) => ['Accepted', 'Confirmed', 'On the way', 'In progress'].includes(b.status)).length,
      completed: all.filter((b) => b.status === 'Completed').length,
      cancelled: all.filter((b) => ['Cancelled', 'Rejected'].includes(b.status)).length,
    };
    return { message: 'Customer bookings fetched.', data: { bookings: list, summary } };
  },

  getProviderBookings(req) {
    const pid = req.user.id;
    const { status, bookingType, search, sort = 'newest' } = req.query;
    const all = store.bookings.filter(
      (b) =>
        b.providerId === pid ||
        (b.isEmergencyBroadcast && b.status === 'Pending' && !b.providerId && b.eligibleProviderIds.includes(pid))
    );
    let list = [...all];
    if (status && status !== 'All') list = list.filter((b) => b.status === status);
    if (bookingType && bookingType !== 'All') list = list.filter((b) => b.bookingType === bookingType);
    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      list = list.filter(
        (b) =>
          b.bookingId.toLowerCase().includes(q) ||
          b.serviceName.toLowerCase().includes(q) ||
          (b.customerName || '').toLowerCase().includes(q) ||
          (b.serviceLocation?.address || '').toLowerCase().includes(q)
      );
    }
    list.sort((a, b) =>
      sort === 'oldest'
        ? new Date(a.createdAt) - new Date(b.createdAt)
        : new Date(b.createdAt) - new Date(a.createdAt)
    );
    const summary = {
      newRequests: all.filter((b) => b.status === 'Pending').length,
      accepted: all.filter((b) => ['Accepted', 'Confirmed'].includes(b.status)).length,
      active: all.filter((b) => ['On the way', 'In progress'].includes(b.status)).length,
      completed: all.filter((b) => b.status === 'Completed').length,
      rejected: all.filter((b) => b.status === 'Rejected').length,
    };
    return { message: 'Provider bookings fetched.', data: { bookings: list, summary } };
  },

  getBookingById(req) {
    const booking = findBooking(req.params.id);
    if (!booking) throw new AppError('Booking not found.', 404);
    return { message: 'Booking details fetched.', data: booking };
  },

  acceptBooking(req) {
    const booking = findBooking(req.params.id);
    if (!booking) throw new AppError('Booking not found.', 404);
    if (booking.status !== 'Pending') {
      throw new AppError(`Booking cannot be accepted in ${booking.status} status.`, 400);
    }
    booking.providerId = req.user.id;
    booking.providerName = booking.providerName || req.user.name || 'Service Provider';
    booking.providerPhone = booking.providerPhone || req.user.phone || '+919876543210';
    booking.providerWhatsapp = booking.providerWhatsapp || '919876543210';
    booking.status = 'Accepted';
    booking.updatedAt = new Date().toISOString();
    booking.statusHistory.push({
      status: 'Accepted',
      changedBy: req.user.id,
      changedByRole: 'provider',
      note: booking.isEmergencyBroadcast ? 'Emergency request accepted by nearby provider.' : 'Accepted by provider.',
      timestamp: booking.updatedAt,
    });
    addNotification({
      userId: booking.customerId,
      bookingId: booking.bookingId,
      title: booking.isEmergencyBroadcast ? 'Emergency Request Accepted' : 'Booking Accepted',
      message: `${booking.providerName} accepted ${booking.bookingId}.`,
      type: booking.isEmergencyBroadcast ? 'emergency_request_accepted' : 'booking_accepted',
    });
    emitToBooking(booking.bookingId, 'booking:updated', booking);
    emitToUser(booking.customerId, 'booking:updated', booking);
    return { message: `Booking ${booking.bookingId} accepted.`, data: booking };
  },

  rejectBooking(req) {
    const booking = findBooking(req.params.id);
    if (!booking) throw new AppError('Booking not found.', 404);
    const reason = String(req.body.rejectionReason || req.body.reason || '').trim();
    if (!reason) throw new AppError('Please provide a rejection reason.', 400);
    booking.status = 'Rejected';
    booking.rejectionReason = reason;
    booking.updatedAt = new Date().toISOString();
    booking.statusHistory.push({
      status: 'Rejected',
      changedBy: req.user.id,
      changedByRole: 'provider',
      note: `Rejected: ${reason}`,
      timestamp: booking.updatedAt,
    });
    addNotification({
      userId: booking.customerId,
      bookingId: booking.bookingId,
      title: 'Booking Rejected',
      message: `Your booking ${booking.bookingId} was declined: ${reason}`,
      type: 'booking_rejected',
    });
    emitToBooking(booking.bookingId, 'booking:updated', booking);
    return { message: `Booking ${booking.bookingId} rejected.`, data: booking };
  },

  cancelBooking(req) {
    const booking = findBooking(req.params.id);
    if (!booking) throw new AppError('Booking not found.', 404);
    if (!CANCELLABLE_STATUSES.includes(booking.status)) {
      throw new AppError(`Bookings in "${booking.status}" status cannot be cancelled.`, 400);
    }
    const reason = String(req.body.cancellationReason || req.body.reason || 'Cancelled by customer').trim();
    booking.status = 'Cancelled';
    booking.cancellationReason = reason;
    booking.updatedAt = new Date().toISOString();
    booking.statusHistory.push({
      status: 'Cancelled',
      changedBy: req.user.id,
      changedByRole: req.user.role,
      note: `Cancelled: ${reason}`,
      timestamp: booking.updatedAt,
    });
    emitToBooking(booking.bookingId, 'booking:updated', booking);
    return { message: `Booking ${booking.bookingId} cancelled.`, data: booking };
  },

  rescheduleBooking(req) {
    const booking = findBooking(req.params.id);
    if (!booking) throw new AppError('Booking not found.', 404);
    const { scheduledDate, scheduledTime, reason = '' } = req.body;
    validateReschedulePayload({ scheduledDate, scheduledTime });
    if (!RESCHEDULABLE_STATUSES.includes(booking.status)) {
      throw new AppError(`Bookings in "${booking.status}" status cannot be rescheduled.`, 400);
    }
    booking.scheduledDate = scheduledDate;
    booking.scheduledTime = scheduledTime;
    booking.rescheduleInfo = {
      requestedDate: scheduledDate,
      requestedTime: scheduledTime,
      reason,
      status: 'PendingProviderConfirmation',
      requestedAt: new Date().toISOString(),
    };
    if (booking.status === 'Confirmed') booking.status = 'Accepted';
    booking.updatedAt = new Date().toISOString();
    booking.statusHistory.push({
      status: booking.status,
      changedBy: req.user.id,
      changedByRole: 'customer',
      note: `Rescheduled to ${scheduledDate} at ${scheduledTime}.`,
      timestamp: booking.updatedAt,
    });
    emitToBooking(booking.bookingId, 'booking:updated', booking);
    return { message: `Booking ${booking.bookingId} rescheduled.`, data: booking };
  },

  updateStatus(req) {
    const booking = findBooking(req.params.id);
    if (!booking) throw new AppError('Booking not found.', 404);
    const { status } = req.body;
    validateStatusTransition(booking.status, status);
    booking.status = status;
    booking.updatedAt = new Date().toISOString();
    booking.statusHistory.push({
      status,
      changedBy: req.user.id,
      changedByRole: req.user.role,
      note: `Status updated to ${status}`,
      timestamp: booking.updatedAt,
    });
    addNotification({
      userId: booking.customerId,
      bookingId: booking.bookingId,
      title: `Booking ${status}`,
      message: `Your booking ${booking.bookingId} is now ${status}.`,
      type: status === 'Completed' ? 'service_completed' : 'booking_confirmed',
    });
    emitToBooking(booking.bookingId, 'booking:updated', booking);
    emitToUser(booking.customerId, 'booking:updated', booking);
    return { message: `Booking ${booking.bookingId} updated to "${status}".`, data: booking };
  },

  getConversations(req) {
    const uid = req.user.id;
    const convs = store.bookings
      .filter((b) => (b.customerId === uid || b.providerId === uid) && b.providerId)
      .map((b) => {
        const thread = store.messages.filter((m) => m.bookingId === b.bookingId);
        const last = thread[thread.length - 1];
        const isCust = b.customerId === uid;
        return {
          bookingId: b.bookingId,
          serviceName: b.serviceName,
          status: b.status,
          counterpartId: isCust ? b.providerId : b.customerId,
          counterpartName: isCust ? b.providerName : b.customerName,
          lastMessage: last?.message || '',
          lastMessageAt: last?.createdAt || b.updatedAt,
          unreadCount: thread.filter((m) => m.receiverId === uid && !m.readStatus).length,
        };
      });
    return { message: 'Conversations fetched.', data: convs };
  },

  getMessages(req) {
    const booking = findBooking(req.params.bookingId);
    if (!booking) throw new AppError('Booking not found.', 404);
    const msgs = store.messages.filter((m) => m.bookingId === booking.bookingId);
    msgs.forEach((m) => {
      if (m.receiverId === req.user.id) m.readStatus = true;
    });
    return { message: 'Messages fetched.', data: { booking, messages: msgs } };
  },

  sendMessage(req) {
    const { bookingId, message } = req.body;
    const booking = findBooking(bookingId);
    if (!booking) throw new AppError('Booking not found.', 404);
    const text = String(message || '').trim();
    if (!text) throw new AppError('Message text cannot be empty.', 400);
    const isCust = booking.customerId === req.user.id;
    const receiverId = isCust ? booking.providerId : booking.customerId;
    const created = {
      _id: `demo-msg-${Date.now()}`,
      bookingId: booking.bookingId,
      senderId: req.user.id,
      senderName: req.user.name,
      senderRole: isCust ? 'customer' : 'provider',
      receiverId,
      message: text,
      readStatus: false,
      createdAt: new Date().toISOString(),
    };
    store.messages.push(created);
    emitToBooking(booking.bookingId, 'chat:message', created);
    emitToUser(receiverId, 'chat:message', created);
    addNotification({
      userId: receiverId,
      bookingId: booking.bookingId,
      title: `New message on ${booking.bookingId}`,
      message: `${created.senderName}: ${text.slice(0, 80)}`,
      type: 'new_chat_message',
    });
    return { statusCode: 201, message: 'Message sent.', data: created };
  },

  getNotifications(req) {
    const list = store.notifications.filter((n) => n.userId === req.user.id);
    const unreadCount = list.filter((n) => !n.isRead).length;
    return { message: 'Notifications fetched.', data: { notifications: list, unreadCount } };
  },

  markNotificationRead(req) {
    const n = store.notifications.find((item) => item._id === req.params.id);
    if (n) n.isRead = true;
    return { message: 'Notification marked as read.', data: n };
  },

  markAllNotificationsRead(req) {
    store.notifications.forEach((n) => {
      if (n.userId === req.user.id) n.isRead = true;
    });
    return { message: 'All notifications marked as read.', data: { unreadCount: 0 } };
  },

  createReview(req) {
    const { bookingId, rating, feedback, isReported = false, reportReason = '' } = req.body;
    const booking = findBooking(bookingId);
    if (!booking) throw new AppError('Booking not found.', 404);
    if (booking.status !== 'Completed') throw new AppError('Only completed bookings can be reviewed.', 400);
    if (store.reviews.some((r) => r.bookingId === booking.bookingId)) {
      throw new AppError('A review has already been submitted for this booking.', 409);
    }
    const review = {
      _id: `demo-rev-${Date.now()}`,
      bookingId: booking.bookingId,
      customerId: req.user.id,
      customerName: req.user.name,
      providerId: booking.providerId,
      serviceId: booking.serviceId,
      serviceName: booking.serviceName,
      rating: Number(rating),
      feedback: String(feedback || '').trim(),
      isReported: Boolean(isReported),
      reportReason: isReported ? String(reportReason || '').trim() : '',
      createdAt: new Date().toISOString(),
    };
    store.reviews.unshift(review);
    return { statusCode: 201, message: 'Review submitted.', data: { review, averageRating: review.rating, totalReviews: store.reviews.length } };
  },

  getMyReviews(req) {
    const list = store.reviews.filter((r) => r.customerId === req.user.id);
    return { message: 'Customer reviews fetched.', data: list };
  },

  getProviderReviews(req) {
    const list = store.reviews.filter((r) => r.providerId === req.params.providerId);
    const avg = list.length ? Number((list.reduce((a, r) => a + r.rating, 0) / list.length).toFixed(2)) : 0;
    return { message: 'Provider reviews fetched.', data: { providerId: req.params.providerId, averageRating: avg, totalReviews: list.length, reviews: list } };
  },
};
