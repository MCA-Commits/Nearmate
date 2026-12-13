import Notification from '../models/Notification.js';
import { AppError, sendSuccess } from '../../../utils/apiResponse.js';

export async function getNotifications(req, res, next) {
  try {
    const userId = req.user.id;
    const [notifications, unreadCount] = await Promise.all([
      Notification.find({ userId }).sort({ createdAt: -1 }).limit(100),
      Notification.countDocuments({ userId, isRead: false }),
    ]);

    return sendSuccess(res, {
      message: 'Notifications fetched.',
      data: { notifications, unreadCount },
    });
  } catch (err) {
    return next(err);
  }
}

export async function markNotificationRead(req, res, next) {
  try {
    const notif = await Notification.findById(req.params.id);
    if (!notif) {
      throw new AppError('Notification not found.', 404);
    }
    if (notif.userId !== req.user.id) {
      throw new AppError('You are not authorized to update this notification.', 403);
    }

    notif.isRead = true;
    await notif.save();

    return sendSuccess(res, {
      message: 'Notification marked as read.',
      data: notif,
    });
  } catch (err) {
    return next(err);
  }
}

export async function markAllNotificationsRead(req, res, next) {
  try {
    await Notification.updateMany(
      { userId: req.user.id, isRead: false },
      { $set: { isRead: true } }
    );

    return sendSuccess(res, {
      message: 'All notifications marked as read.',
      data: { unreadCount: 0 },
    });
  } catch (err) {
    return next(err);
  }
}
