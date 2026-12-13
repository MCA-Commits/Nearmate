import jwt from 'jsonwebtoken';
import { getEnv } from '../../../config/env.js';

/**
 * Registers Socket.IO authentication and room subscriptions for real-time
 * booking status updates, chat messaging, and notifications.
 */
export function registerBookingSocketHandlers(io) {
  const env = getEnv();
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    const devUserId = socket.handshake.auth?.userId;

    if (token) {
      try {
        const decoded = jwt.verify(token, env.JWT_SECRET);
        socket.user = {
          id: String(decoded.id || decoded._id || decoded.userId || decoded.sub),
          role: (decoded.role || 'customer').toLowerCase(),
        };
        return next();
      } catch {
        return next(new Error('Invalid socket authentication token'));
      }
    }

    if (env.ALLOW_DEV_AUTH_HEADER && devUserId) {
      socket.user = {
        id: String(devUserId),
        role: String(socket.handshake.auth?.role || 'customer').toLowerCase(),
      };
      return next();
    }

    return next(new Error('Socket authentication required'));
  });

  io.on('connection', (socket) => {
    const userId = socket.user?.id;
    if (userId) {
      socket.join(`user:${userId}`);
    }

    socket.on('booking:join', (bookingId) => {
      if (bookingId) {
        socket.join(`booking:${String(bookingId)}`);
      }
    });

    socket.on('booking:leave', (bookingId) => {
      if (bookingId) {
        socket.leave(`booking:${String(bookingId)}`);
      }
    });

    socket.on('chat:typing', ({ bookingId, isTyping }) => {
      if (bookingId) {
        socket.to(`booking:${String(bookingId)}`).emit('chat:typing', {
          bookingId,
          userId,
          isTyping: Boolean(isTyping),
        });
      }
    });
  });
}
