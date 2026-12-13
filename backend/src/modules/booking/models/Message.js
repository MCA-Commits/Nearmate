import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      required: [true, 'Booking ID is required'],
      index: true,
      trim: true,
    },
    bookingRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      default: null,
    },
    senderId: {
      type: String,
      required: [true, 'Sender ID is required'],
      index: true,
    },
    senderName: {
      type: String,
      default: 'User',
      trim: true,
    },
    senderRole: {
      type: String,
      enum: ['customer', 'provider'],
      required: true,
    },
    receiverId: {
      type: String,
      required: [true, 'Receiver ID is required'],
      index: true,
    },
    message: {
      type: String,
      required: [true, 'Message text is required'],
      trim: true,
      maxlength: [2000, 'Message cannot exceed 2000 characters'],
    },
    readStatus: {
      type: Boolean,
      default: false,
      index: true,
    },
    readAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

messageSchema.index({ bookingId: 1, createdAt: 1 });
messageSchema.index({ receiverId: 1, readStatus: 1 });

const Message =
  mongoose.models.Module4Message ||
  mongoose.model('Module4Message', messageSchema, 'messages');

export default Message;
