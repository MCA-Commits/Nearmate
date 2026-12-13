import { Server } from 'socket.io';
import env from '../config/env.js';

let ioInstance = null;

export function initSocket(httpServer, registerHandlers) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: env.clientUrl,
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
