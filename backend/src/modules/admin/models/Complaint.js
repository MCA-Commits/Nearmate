import mongoose from 'mongoose';
import { COMPLAINT_STATUSES } from '../admin.constants.js';

const historySchema = new mongoose.Schema(
  {
    action: { type: String, required: true, trim: true },
    note: { type: String, default: '', trim: true },
    admin: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const complaintSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    customerName: { type: String, trim: true, default: '' },
    customerEmail: { type: String, trim: true, default: '' },
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Provider',
      default: null,
    },
    providerName: { type: String, trim: true, default: '' },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      default: null,
    },
    bookingReference: { type: String, trim: true, default: '' },
    subject: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: COMPLAINT_STATUSES,
      default: 'open',
      index: true,
    },
    resolution: { type: String, default: '', trim: true },
    history: [historySchema],
  },
  {
    collection: 'complaints',
    timestamps: true,
  }
);

const Complaint =
  mongoose.models.Complaint || mongoose.model('Complaint', complaintSchema);

export default Complaint;
