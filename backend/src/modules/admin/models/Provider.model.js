const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: { type: String, default: 'identity' },
    url: { type: String, default: '' },
    verified: { type: Boolean, default: false },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const providerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    businessName: { type: String, required: true, trim: true },
    providerType: { type: String, enum: ['individual', 'business'], default: 'individual' },
    contactNumber: { type: String, default: '' },
    whatsappNumber: { type: String, default: '' },
    address: { type: String, default: '' },
    city: { type: String, default: '', index: true },
    experienceYears: { type: Number, default: 0 },
    categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
    documents: [documentSchema],
    verificationStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'suspended'],
      default: 'pending',
      index: true,
    },
    rejectionReason: { type: String, default: '' },
    rating: { type: Number, default: 0 },
    completedJobs: { type: Number, default: 0 },
    lastActiveAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Provider || mongoose.model('Provider', providerSchema);
