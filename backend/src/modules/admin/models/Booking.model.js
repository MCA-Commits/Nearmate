const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    referenceId: { type: String, required: true, unique: true, index: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: 'Provider' },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    serviceName: { type: String, required: true, trim: true },
    problemDescription: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'confirmed', 'on_the_way', 'in_progress', 'completed', 'cancelled'],
      default: 'pending',
      index: true,
    },
    isEmergency: { type: Boolean, default: false, index: true },
    hasDispute: { type: Boolean, default: false, index: true },
    disputeNote: { type: String, default: '' },
    disputeResolution: { type: String, default: '' },
    disputeResolvedAt: { type: Date },
    city: { type: String, default: '', index: true },
    locality: { type: String, default: '' },
    scheduledAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);
