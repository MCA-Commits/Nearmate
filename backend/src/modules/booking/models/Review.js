import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      required: [true, 'Booking ID is required'],
      unique: true,
      index: true,
      trim: true,
    },
    bookingRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      default: null,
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
    providerId: {
      type: String,
      required: [true, 'Provider ID is required'],
      index: true,
    },
    serviceId: {
      type: String,
      default: '',
    },
    serviceName: {
      type: String,
      default: '',
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be at least 1 star'],
      max: [5, 'Rating cannot exceed 5 stars'],
    },
    feedback: {
      type: String,
      required: [true, 'Written feedback is required'],
      minlength: [5, 'Feedback must be at least 5 characters'],
      maxlength: [1500, 'Feedback cannot exceed 1500 characters'],
      trim: true,
    },
    isReported: {
      type: Boolean,
      default: false,
    },
    reportReason: {
      type: String,
      default: '',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

reviewSchema.index({ providerId: 1, createdAt: -1 });

const Review =
  mongoose.models.Module4Review ||
  mongoose.model('Module4Review', reviewSchema, 'reviews');

export default Review;
