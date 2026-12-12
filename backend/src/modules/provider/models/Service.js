const {
  SERVICE_CATEGORIES,
  PRICE_UNITS,
  COLLECTION_NAMES,
} = require('../constants/providerConstants');

/**
 * Builds the Service Mongoose model using the shared Mongoose instance.
 * Never creates a separate database connection.
 */
function createServiceModel(mongooseInstance) {
  if (!mongooseInstance || !mongooseInstance.Schema) {
    throw new Error('A valid Mongoose instance is required to initialize the Service model.');
  }

  if (mongooseInstance.models && mongooseInstance.models.Service) {
    return mongooseInstance.models.Service;
  }

  const { Schema } = mongooseInstance;

  const serviceImageSchema = new Schema(
    {
      url: { type: String, required: true, trim: true },
      publicId: { type: String, trim: true, default: '' },
      caption: { type: String, trim: true, maxlength: 200, default: '' },
      mimeType: { type: String, trim: true, default: '' },
      size: { type: Number, min: 0, default: 0 },
      uploadedAt: { type: Date, default: Date.now },
    },
    { _id: false }
  );

  const serviceSchema = new Schema(
    {
      providerId: {
        type: Schema.Types.ObjectId,
        ref: 'Provider',
        required: true,
        index: true,
      },
      userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
      },
      serviceName: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 120,
      },
      category: {
        type: String,
        required: true,
        enum: SERVICE_CATEGORIES,
        index: true,
      },
      categoryId: {
        type: Schema.Types.ObjectId,
        ref: 'Category',
        default: null,
      },
      description: {
        type: String,
        required: true,
        trim: true,
        minlength: 10,
        maxlength: 1500,
      },
      startingPrice: {
        type: Number,
        required: true,
        min: 0,
      },
      priceUnit: {
        type: String,
        enum: PRICE_UNITS,
        default: 'per_visit',
      },
      images: {
        type: [serviceImageSchema],
        default: [],
      },
      isActive: {
        type: Boolean,
        default: true,
        index: true,
      },
    },
    {
      timestamps: true,
      collection: COLLECTION_NAMES.SERVICES,
    }
  );

  serviceSchema.index({ providerId: 1, isActive: 1 });
  serviceSchema.index({ category: 1, isActive: 1 });

  return mongooseInstance.model('Service', serviceSchema);
}

let Service = null;
try {
  const mongoose = require('mongoose');
  Service = createServiceModel(mongoose);
} catch {
  Service = null;
}

module.exports = {
  Service,
  createServiceModel,
};
