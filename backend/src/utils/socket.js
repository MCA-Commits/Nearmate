import { Server } from 'socket.io';
import { getEnv } from '../config/env.js';

let ioInstance = null;

export function initSocket(httpServer, registerHandlers) {
  const { CLIENT_URL, NODE_ENV } = getEnv();
  ioInstance = new Server(httpServer, {
    cors: {
      origin(origin, callback) {
        const isLocalDevOrigin =
          NODE_ENV !== 'production' &&
          origin &&
          /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);
        if (!origin || origin === CLIENT_URL || isLocalDevOrigin) {
          return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS policy.'));
      },
      methods: ['GET', 'POST', 'PATCH', 'DELETE'],
      credentials: true,
    },
  });

  if (typeof registerHandlers === 'function') {
    registerHandlers(ioInstance);
  }

  return ioInstance;
}

export function getIO() {
  return ioInstance;
}

export function emitToUser(userId, event, payload) {
  if (!ioInstance || !userId) return;
  ioInstance.to(`user:${String(userId)}`).emit(event, payload);
}

export function emitToBooking(bookingId, event, payload) {
  if (!ioInstance || !bookingId) return;
  ioInstance.to(`booking:${String(bookingId)}`).emit(event, payload);
}
