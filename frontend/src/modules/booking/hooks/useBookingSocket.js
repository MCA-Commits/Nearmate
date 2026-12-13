import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { API_ORIGIN, getActiveUser, getAuthToken } from '../services/apiClient.js';

/**
 * Connects to the Module 4 Socket.IO server for real-time booking updates,
 * chat messages, and notifications. Gracefully no-ops if backend is offline.
 */
export function useBookingSocket({ bookingId = null, onEvent = {} } = {}) {
  const handlersRef = useRef(onEvent);
  handlersRef.current = onEvent;

  const socketRef = useRef(null);

  useEffect(() => {
    const token = getAuthToken();
    const user = getActiveUser();

    const socket = io(API_ORIGIN, {
      auth: token
        ? { token }
        : { userId: user.id, role: user.role },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
    });

    socketRef.current = socket;

    const eventNames = [
      'booking:new',
      'booking:updated',
      'booking:emergency',
      'booking:emergency_claimed',
      'chat:message',
      'chat:read',
      'chat:typing',
      'notification:new',
    ];

    eventNames.forEach((evt) => {
      socket.on(evt, (payload) => {
        const cb = handlersRef.current?.[evt];
        if (typeof cb === 'function') {
          cb(payload);
        }
      });
    });

    if (bookingId) {
      socket.emit('booking:join', bookingId);
    }

    return () => {
      if (bookingId) {
        socket.emit('booking:leave', bookingId);
      }
      socket.disconnect();
      socketRef.current = null;
    };
  }, [bookingId]);

  return socketRef;
}
