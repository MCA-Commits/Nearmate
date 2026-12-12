import mongoose from 'mongoose';
import { BOOKING_STATUSES } from '../modules/customer/booking.constants.js';

const addressSnapshotSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    addressLine1: { type: String, required: true, trim: true },
    addressLine2: { type: String, trim: true, default: '' },
    landmark: { type: String, trim: true, default: '' },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true },
    country: { type: String, trim: true, default: 'India' },
    addressType: { type: String, trim: true, default: 'Home' },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Customer reference is required.'],
      index: true,
    },
    bookingReference: {
      type: String,
      required: [true, 'Booking reference is required.'],
      unique: true,
      trim: true,
    },
    serviceName: {
      type: String,
      required: [true, 'Service name is required.'],
      trim: true,
    },
    serviceCategory: {
      type: String,
      required: [true, 'Service category is required.'],
      trim: true,
    },
    bookingDate: {
      type: Date,
      required: [true, 'Booking date is required.'],
    },
    bookingTime: {
      type: String,
      required: [true, 'Booking time is required.'],
      trim: true,
    },
    addressSnapshot: {
      type: addressSnapshotSchema,
      required: [true, 'Address snapshot is required.'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: 'Pending',
    },
    cancellationReason: {
      type: String,
      trim: true,
      default: '',
    },
    cancelledAt: {
      type: Date,
      default: null,
    },
  },
  {
    collection: 'bookings',
    timestamps: true,
  }
);

bookingSchema.methods.toSafeObject = function toSafeObject() {
  return {
    id: this._id,
    customer: this.customer,
    bookingReference: this.bookingReference,
    serviceName: this.serviceName,
    serviceCategory: this.serviceCategory,
    bookingDate: this.bookingDate,
    bookingTime: this.bookingTime,
    addressSnapshot: this.addressSnapshot,
    description: this.description || '',
    status: this.status,
    cancellationReason: this.cancellationReason || '',
    cancelledAt: this.cancelledAt,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;
