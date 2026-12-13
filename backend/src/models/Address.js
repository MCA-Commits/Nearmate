import mongoose from 'mongoose';

const ADDRESS_TYPES = ['Home', 'Work', 'Other'];

const addressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required.'],
      index: true,
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required.'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required.'],
      trim: true,
    },
    addressLine1: {
      type: String,
      required: [true, 'Address line 1 is required.'],
      trim: true,
    },
    addressLine2: {
      type: String,
      trim: true,
      default: '',
    },
    landmark: {
      type: String,
      trim: true,
      default: '',
    },
    city: {
      type: String,
      required: [true, 'City is required.'],
      trim: true,
    },
    state: {
      type: String,
      required: [true, 'State is required.'],
      trim: true,
    },
    postalCode: {
      type: String,
      required: [true, 'Postal code is required.'],
      trim: true,
    },
    country: {
      type: String,
      required: [true, 'Country is required.'],
      trim: true,
      default: 'India',
    },
    addressType: {
      type: String,
      enum: ADDRESS_TYPES,
      default: 'Home',
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  {
    collection: 'addresses',
    timestamps: true,
  }
);

// Enforce at most one default address per customer at the database level
addressSchema.index(
  { user: 1, isDefault: 1 },
  { unique: true, partialFilterExpression: { isDefault: true } }
);

addressSchema.methods.toSafeObject = function toSafeObject() {
  return {
    id: this._id,
    user: this.user,
    fullName: this.fullName,
    phone: this.phone,
    addressLine1: this.addressLine1,
    addressLine2: this.addressLine2 || '',
    landmark: this.landmark || '',
    city: this.city,
    state: this.state,
    postalCode: this.postalCode,
    country: this.country,
    addressType: this.addressType,
    isDefault: Boolean(this.isDefault),
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

const Address = mongoose.model('Address', addressSchema);

export default Address;
export { ADDRESS_TYPES };
