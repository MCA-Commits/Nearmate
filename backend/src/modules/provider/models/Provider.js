const {
  PROVIDER_TYPES,
  PROVIDER_TYPE_VALUES,
  VERIFICATION_STATUSES,
  VERIFICATION_STATUS_VALUES,
  COLLECTION_NAMES,
} = require('../constants/providerConstants');

/**
 * Computes profile completion percentage and missing fields from a provider object.
 * @param {object} provider
 * @returns {{ percentage: number, isComplete: boolean, completedFields: string[], missingFields: string[] }}
 */
function calculateProfileCompletion(provider = {}) {
  const isBusiness = provider.providerType === PROVIDER_TYPES.BUSINESS;

  const checks = [
    { key: 'providerType', ok: PROVIDER_TYPE_VALUES.includes(provider.providerType) },
    {
      key: 'businessName',
      ok: isBusiness
        ? Boolean(provider.businessName && String(provider.businessName).trim())
        : true,
    },
    { key: 'ownerName', ok: Boolean(provider.ownerName && String(provider.ownerName).trim()) },
    { key: 'contactNumber', ok: Boolean(provider.contactNumber && String(provider.contactNumber).trim()) },
    { key: 'whatsappNumber', ok: Boolean(provider.whatsappNumber && String(provider.whatsappNumber).trim()) },
    { key: 'email', ok: Boolean(provider.email && String(provider.email).trim()) },
    { key: 'profileImage', ok: Boolean(provider.profileImage && provider.profileImage.url) },
    {
      key: 'businessDescription',
      ok: Boolean(provider.businessDescription && String(provider.businessDescription).trim().length >= 20),
    },
    {
      key: 'yearsOfExperience',
      ok: typeof provider.yearsOfExperience === 'number' && !Number.isNaN(provider.yearsOfExperience) && provider.yearsOfExperience >= 0,
    },
    { key: 'address', ok: Boolean(provider.address && String(provider.address).trim()) },
    { key: 'city', ok: Boolean(provider.city && String(provider.city).trim()) },
    { key: 'pinCode', ok: Boolean(provider.pinCode && /^\d{6}$/.test(String(provider.pinCode).trim())) },
    {
      key: 'businessImages',
      ok: Array.isArray(provider.businessImages) && provider.businessImages.length > 0,
    },
  ];

  const completedFields = checks.filter((c) => c.ok).map((c) => c.key);
  const missingFields = checks.filter((c) => !c.ok).map((c) => c.key);
  const percentage = Math.round((completedFields.length / checks.length) * 100);

  return {
    percentage,
    isComplete: missingFields.length === 0,
    completedFields,
    missingFields,
  };
}

/**
 * Strips private verification documents and internal fields for public provider views.
 * @param {object} providerDoc
 * @returns {object|null}
 */
function toPublicProviderDTO(providerDoc) {
  if (!providerDoc) return null;
  const plain = typeof providerDoc.toObject === 'function' ? providerDoc.toObject() : { ...providerDoc };

  return {
    _id: plain._id,
    providerId: plain._id,
    userId: plain.userId,
    providerType: plain.providerType,
    businessName: plain.businessName || '',
    ownerName: plain.ownerName,
    contactNumber: plain.contactNumber,
    whatsappNumber: plain.whatsappNumber || '',
    email: plain.email,
    profileImage: plain.profileImage || null,
    businessDescription: plain.businessDescription || '',
    yearsOfExperience: plain.yearsOfExperience ?? 0,
    address: plain.address,
    city: plain.city,
    pinCode: plain.pinCode,
    location: plain.location || null,
    businessImages: Array.isArray(plain.businessImages) ? plain.businessImages : [],
    profileCompletion: plain.profileCompletion || calculateProfileCompletion(plain),
    verificationStatus: plain.verification?.status || VERIFICATION_STATUSES.NOT_SUBMITTED,
    isVerified: plain.verification?.status === VERIFICATION_STATUSES.APPROVED,
    createdAt: plain.createdAt,
    updatedAt: plain.updatedAt,
  };
}

/**
 * Builds the Provider Mongoose model using the shared Mongoose instance.
 * Never creates a separate database connection.
 */
function createProviderModel(mongooseInstance) {
  if (!mongooseInstance || !mongooseInstance.Schema) {
    throw new Error('A valid Mongoose instance is required to initialize the Provider model.');
  }

  if (mongooseInstance.models && mongooseInstance.models.Provider) {
    return mongooseInstance.models.Provider;
  }

  const { Schema } = mongooseInstance;

  const mediaAssetSchema = new Schema(
    {
      url: { type: String, required: true, trim: true },
      publicId: { type: String, trim: true, default: '' },
      caption: { type: String, trim: true, maxlength: 200, default: '' },
      mimeType: { type: String, trim: true, default: '' },
      size: { type: Number, min: 0, default: 0 },
      verified: { type: Boolean, default: false },
      uploadedAt: { type: Date, default: Date.now },
    },
    { _id: false }
  );

  const verificationDocSchema = new Schema(
    {
      docType: { type: String, required: true, trim: true, maxlength: 80 },
      docNumberMasked: { type: String, trim: true, maxlength: 40, default: '' },
      fileName: { type: String, trim: true, maxlength: 200, default: '' },
      url: { type: String, required: true, trim: true },
      publicId: { type: String, trim: true, default: '' },
      mimeType: { type: String, trim: true, default: '' },
      size: { type: Number, min: 0, default: 0 },
      verified: { type: Boolean, default: false },
      uploadedAt: { type: Date, default: Date.now },
    },
    { _id: false }
  );

  const providerSchema = new Schema(
    {
      userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true,
        index: true,
      },
      providerType: {
        type: String,
        enum: PROVIDER_TYPE_VALUES,
        required: true,
      },
      businessName: {
        type: String,
        trim: true,
        maxlength: 120,
        default: '',
      },
      ownerName: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 100,
      },
      contactNumber: {
        type: String,
        required: true,
        trim: true,
        maxlength: 20,
      },
      whatsappNumber: {
        type: String,
        trim: true,
        maxlength: 20,
        default: '',
      },
      email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        maxlength: 160,
      },
      profileImage: {
        type: mediaAssetSchema,
        default: null,
      },
      businessDescription: {
        type: String,
        trim: true,
        maxlength: 1500,
        default: '',
      },
      yearsOfExperience: {
        type: Number,
        min: 0,
        max: 80,
        default: 0,
      },
      address: {
        type: String,
        required: true,
        trim: true,
        maxlength: 300,
      },
      city: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100,
        index: true,
      },
      pinCode: {
        type: String,
        required: true,
        trim: true,
        match: [/^\d{6}$/, 'PIN code must be a 6-digit number'],
        index: true,
      },
      location: {
        type: {
          type: String,
          enum: ['Point'],
          default: 'Point',
        },
        coordinates: {
          type: [Number],
          default: undefined,
        },
        landmark: { type: String, trim: true, maxlength: 150, default: '' },
      },
      businessImages: {
        type: [mediaAssetSchema],
        default: [],
      },
      profileCompletion: {
        percentage: { type: Number, min: 0, max: 100, default: 0 },
        isComplete: { type: Boolean, default: false },
        completedFields: { type: [String], default: [] },
        missingFields: { type: [String], default: [] },
      },
      verification: {
        status: {
          type: String,
          enum: VERIFICATION_STATUS_VALUES,
          default: VERIFICATION_STATUSES.NOT_SUBMITTED,
          index: true,
        },
        identityDocuments: {
          type: [verificationDocSchema],
          default: [],
        },
        businessDocuments: {
          type: [verificationDocSchema],
          default: [],
        },
        notes: {
          type: String,
          trim: true,
          maxlength: 500,
          default: '',
        },
        rejectionReason: {
          type: String,
          trim: true,
          maxlength: 500,
          default: '',
        },
        submittedAt: { type: Date, default: null },
        resubmittedAt: { type: Date, default: null },
        reviewedAt: { type: Date, default: null },
        reviewedBy: {
          type: Schema.Types.ObjectId,
          ref: 'User',
          default: null,
        },
        submissionCount: { type: Number, min: 0, default: 0 },
      },
    },
    {
      timestamps: true,
      collection: COLLECTION_NAMES.PROVIDERS,
    }
  );

  providerSchema.index({ 'location.coordinates': '2dsphere' }, { sparse: true });

  providerSchema.pre('save', function syncProfileCompletion() {
    this.profileCompletion = calculateProfileCompletion(this);
  });

  return mongooseInstance.model('Provider', providerSchema);
}

let Provider = null;
try {
  const mongoose = require('mongoose');
  Provider = createProviderModel(mongoose);
} catch {
  // Mongoose is loaded from the shared backend package when wired into backend/src/app.js
  Provider = null;
}

module.exports = {
  Provider,
  createProviderModel,
  calculateProfileCompletion,
  toPublicProviderDTO,
};
