import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Message from '../models/Message.js';
import { AppError, sendSuccess } from '../../../utils/apiResponse.js';
import { emitToBooking, emitToUser } from '../../../utils/socket.js';
import { createNotification } from '../services/notificationService.js';

async function findAuthorizedBooking(bookingIdOrRef, userId) {
  const query = mongoose.Types.ObjectId.isValid(bookingIdOrRef)
    ? { $or: [{ _id: bookingIdOrRef }, { bookingId: bookingIdOrRef }] }
    : { bookingId: bookingIdOrRef };

  const booking = await Booking.findOne(query);
  if (!booking) {
    throw new AppError('Booking not found.', 404);
  }

  const isParticipant = booking.customerId === userId || booking.providerId === userId;
  if (!isParticipant) {
    throw new AppError('You are not authorized to access messages for this booking.', 403);
  }
  return booking;
}

export async function getConversations(req, res, next) {
  try {
    const userId = req.user.id;
    const bookings = await Booking.find({
      $or: [{ customerId: userId }, { providerId: userId }],
      providerId: { $ne: null },
    })
      .sort({ updatedAt: -1 })
      .select('bookingId serviceName status customerId customerName providerId providerName providerPhone providerWhatsapp updatedAt');

    const bookingIds = bookings.map((b) => b.bookingId);
    const [lastMessages, unreadCounts] = await Promise.all([
      Message.aggregate([
        { $match: { bookingId: { $in: bookingIds } } },
        { $sort: { createdAt: -1 } },
        {
          $group: {
            _id: '$bookingId',
            lastMessage: { $first: '$message' },
            lastSenderId: { $first: '$senderId' },
            lastCreatedAt: { $first: '$createdAt' },
          },
        },
      ]),
      Message.aggregate([
        { $match: { bookingId: { $in: bookingIds }, receiverId: userId, readStatus: false } },
        { $group: { _id: '$bookingId', count: { $sum: 1 } } },
      ]),
    ]);

    const lastMap = new Map(lastMessages.map((m) => [m._id, m]));
    const unreadMap = new Map(unreadCounts.map((u) => [u._id, u.count]));

    const conversations = bookings.map((b) => {
      const last = lastMap.get(b.bookingId);
      const isCustomer = b.customerId === userId;
      return {
        bookingId: b.bookingId,
        serviceName: b.serviceName,
        status: b.status,
        counterpartId: isCustomer ? b.providerId : b.customerId,
        counterpartName: isCustomer ? b.providerName || 'Service Provider' : b.customerName || 'Customer',
        counterpartPhone: isCustomer ? b.providerPhone : '',
        counterpartWhatsapp: isCustomer ? b.providerWhatsapp : '',
        lastMessage: last?.lastMessage || '',
        lastMessageAt: last?.lastCreatedAt || b.updatedAt,
        unreadCount: unreadMap.get(b.bookingId) || 0,
      };
    });

    return sendSuccess(res, {
      message: 'Conversations fetched.',
      data: conversations,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMessagesByBooking(req, res, next) {
  try {
    const booking = await findAuthorizedBooking(req.params.bookingId, req.user.id);
    const messages = await Message.find({ bookingId: booking.bookingId }).sort({ createdAt: 1 });

    // Mark incoming messages as read when opened
    await Message.updateMany(
      { bookingId: booking.bookingId, receiverId: req.user.id, readStatus: false },
      { $set: { readStatus: true, readAt: new Date() } }
    );

    return sendSuccess(res, {
      message: 'Messages fetched.',
      data: { booking, messages },
    });
  } catch (err) {
    return next(err);
  }
}

export async function sendMessage(req, res, next) {
  try {
    const { bookingId, message } = req.body;
    if (!bookingId) {
      throw new AppError('bookingId is required.', 400);
    }
    const text = String(message || '').trim();
    if (!text) {
      throw new AppError('Message text cannot be empty.', 400);
    }

    const booking = await findAuthorizedBooking(bookingId, req.user.id);
    if (!booking.providerId) {
      throw new AppError('Cannot send messages until a provider is assigned to this booking.', 400);
    }

    const isCustomer = booking.customerId === req.user.id;
    const senderRole = isCustomer ? 'customer' : 'provider';
    const receiverId = isCustomer ? booking.providerId : booking.customerId;

    const created = await Message.create({
      bookingId: booking.bookingId,
      bookingRef: booking._id,
      senderId: req.user.id,
      senderName: req.user.name || (isCustomer ? booking.customerName : booking.providerName),
      senderRole,
      receiverId,
      message: text,
      readStatus: false,
    });

    emitToBooking(booking.bookingId, 'chat:message', created);
    emitToUser(receiverId, 'chat:message', created);

    await createNotification({
      userId: receiverId,
      bookingId: booking.bookingId,
      title: `New message on ${booking.bookingId}`,
      message: `${created.senderName}: ${text.slice(0, 80)}`,
      type: 'new_chat_message',
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Message sent.',
      data: created,
    });
  } catch (err) {
    return next(err);
  }
}

export async function markMessageAsRead(req, res, next) {
  try {
    const msg = await Message.findById(req.params.id);
    if (!msg) {
      throw new AppError('Message not found.', 404);
    }
    if (msg.receiverId !== req.user.id) {
      throw new AppError('You are not authorized to mark this message as read.', 403);
    }

    msg.readStatus = true;
    msg.readAt = new Date();
    await msg.save();

    emitToBooking(msg.bookingId, 'chat:read', {
      messageId: msg._id,
      bookingId: msg.bookingId,
      readAt: msg.readAt,
    });

    return sendSuccess(res, {
      message: 'Message marked as read.',
      data: msg,
    });
  } catch (err) {
    return next(err);
  }
}
