import Notification from '../models/Notification.js';
import { emitToUser } from '../../../utils/socket.js';

/**
 * Creates a persistent notification in MongoDB and emits it over Socket.IO.
 */
export async function createNotification({ userId, bookingId = '', title, message, type, metadata = {} }) {
  if (!userId) return null;

  const notification = await Notification.create({
    userId: String(userId),
    bookingId: String(bookingId || ''),
    title,
    message,
    type,
    metadata,
  });

  emitToUser(userId, 'notification:new', notification);
  return notification;
}

/**
 * Sends notifications to multiple users (used for Emergency Booking broadcasts).
 */
export async function createBulkNotifications(userIds = [], payload) {
  const uniqueIds = [...new Set(userIds.filter(Boolean).map(String))];
  if (uniqueIds.length === 0) return [];

  const docs = uniqueIds.map((userId) => ({
    userId,
    bookingId: String(payload.bookingId || ''),
    title: payload.title,
    message: payload.message,
    type: payload.type,
    metadata: payload.metadata || {},
  }));

  const created = await Notification.insertMany(docs);
  created.forEach((notif) => {
    emitToUser(notif.userId, 'notification:new', notif);
  });

  return created;
}
