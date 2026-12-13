import { Router } from 'express';
import { authenticate } from '../../../middleware/auth.js';
import { withDevFallback } from '../../../middleware/devFallback.js';
import { devBookingHandlers } from '../services/devMemoryStore.js';
import {
  getConversations,
  getMessagesByBooking,
  markMessageAsRead,
  sendMessage,
} from '../controllers/messageController.js';

const router = Router();

router.use(authenticate);

router.get('/conversations', withDevFallback(devBookingHandlers.getConversations), getConversations);
router.get('/:bookingId', withDevFallback(devBookingHandlers.getMessages), getMessagesByBooking);
router.post('/', withDevFallback(devBookingHandlers.sendMessage), sendMessage);
router.patch('/:id/read', markMessageAsRead);

export default router;
