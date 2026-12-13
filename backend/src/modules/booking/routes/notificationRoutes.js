import { Router } from 'express';
import { authenticate } from '../../../middleware/auth.js';
import { withDevFallback } from '../../../middleware/devFallback.js';
import { devBookingHandlers } from '../services/devMemoryStore.js';
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../controllers/notificationController.js';

const router = Router();

router.use(authenticate);

router.get('/', withDevFallback(devBookingHandlers.getNotifications), getNotifications);
router.patch('/read-all', withDevFallback(devBookingHandlers.markAllNotificationsRead), markAllNotificationsRead);
router.patch('/:id/read', withDevFallback(devBookingHandlers.markNotificationRead), markNotificationRead);

export default router;
