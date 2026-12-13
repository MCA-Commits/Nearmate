import mongoose from 'mongoose';

export const BOOKING_TYPES = [
  'Instant Booking',
  'Scheduled Booking',
  'Emergency Booking',
];

export const BOOKING_STATUSES = [
  'Pending',
  'Accepted',
  'Rejected',
  'Confirmed',
  'On the way',
  'In progress',
  'Completed',
  'Cancelled',
];

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      required: true,
    },
    changedBy: {
      type: String,
      required: true,
    },
    changedByRole: {
      type: String,
      enum: ['customer', 'provider', 'admin', 'system'],
      default: 'system',
    },
    note: {
      type: String,
      default: '',
      trim: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const problemImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    originalName: { type: String, default: '' },
  },
  { _id: false }
);

const serviceLocationSchema = new mongoose.Schema(
  {
    address: { type: String, required: true, trim: true },
    landmark: { type: String, default: '', trim: true },
    city: { type: String, default: '', trim: true },
    pincode: { type: String, default: '', trim: true },
    coordinates: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
    },
  },
  { _id: false }
);

const rescheduleInfoSchema = new mongoose.Schema(
  {
    requestedDate: { type: String, default: '' },
    requestedTime: { type: String, default: '' },
    reason: { type: String, default: '' },
    status: {
      type: String,
      enum: ['None', 'PendingProviderConfirmation', 'Approved', 'Declined'],
      default: 'None',
    },
    requestedAt: { type: Date, default: null },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    customerId: {
      type: String,
      required: [true, 'Customer ID is required'],
      index: true,
    },
    customerName: {
      type: String,
      default: 'Customer',
      trim: true,
    },
    customerPhone: {
      type: String,
      default: '',
      trim: true,
    },
    customerEmail: {
      type: String,
      default: '',
      trim: true,
    },
    providerId: {
      type: String,
      default: null,
      index: true,
    },
    providerName: {
      type: String,
      default: '',
      trim: true,
    },
    providerPhone: {
      type: String,
      default: '',
      trim: true,
    },
    providerWhatsapp: {
      type: String,
      default: '',
      trim: true,
    },
    providerRating: {
      type: Number,
      default: 0,
    },
    eligibleProviderIds: {
      type: [String],
      default: [],
      index: true,
    },
    isEmergencyBroadcast: {
      type: Boolean,
      default: false,
    },
    serviceId: {
      type: String,
      required: [true, 'Service ID is required'],
      index: true,
    },
    serviceName: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
    },
    serviceCategory: {
      type: String,
      default: '',
      trim: true,
    },
    servicePrice: {
      type: Number,
      default: 0,
      min: 0,
    },
    bookingType: {
      type: String,
      enum: BOOKING_TYPES,
      required: [true, 'Booking type is required'],
    },
    problemDescription: {
      type: String,
      required: [true, 'Problem description is required'],
      minlength: [10, 'Problem description must be at least 10 characters'],
      maxlength: [2000, 'Problem description cannot exceed 2000 characters'],
      trim: true,
    },
    problemImages: {
      type: [problemImageSchema],
      default: [],
    },
    serviceLocation: {
      type: serviceLocationSchema,
      required: [true, 'Service location is required'],
    },
    scheduledDate: {
      type: String,
      default: '',
      trim: true,
    },
    scheduledTime: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: 'Pending',
      index: true,
    },
    rejectionReason: {
      type: String,
      default: '',
      trim: true,
    },
    cancellationReason: {
      type: String,
      default: '',
      trim: true,
    },
    rescheduleInfo: {
      type: rescheduleInfoSchema,
      default: () => ({}),
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.index({ customerId: 1, createdAt: -1 });
bookingSchema.index({ providerId: 1, status: 1, createdAt: -1 });
bookingSchema.index({ bookingType: 1, status: 1, eligibleProviderIds: 1 });

const Booking =
  mongoose.models.Module4Booking ||
  mongoose.model('Module4Booking', bookingSchema, 'module4_bookings');

export default Booking;
