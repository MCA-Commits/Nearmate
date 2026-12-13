import mongoose from 'mongoose';

export const NOTIFICATION_TYPES = [
  'new_booking_request',
  'booking_accepted',
  'booking_rejected',
  'booking_confirmed',
  'provider_on_the_way',
  'service_started',
  'service_completed',
  'booking_cancelled',
  'booking_rescheduled',
  'new_chat_message',
  'emergency_request_accepted',
  'emergency_broadcast',
];

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: [true, 'User ID is required'],
      index: true,
    },
    bookingId: {
      type: String,
      default: '',
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Notification title is required'],
      trim: true,
    },
    message: {
      type: String,
      required: [true, 'Notification message is required'],
      trim: true,
    },
    type: {
      type: String,
      enum: NOTIFICATION_TYPES,
      required: true,
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });

const Notification =
  mongoose.models.Module4Notification ||
  mongoose.model('Module4Notification', notificationSchema, 'notifications');

export default Notification;
