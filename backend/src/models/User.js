import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, 'First name is required.'],
      trim: true,
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required.'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email address is required.'],
      lowercase: true,
      trim: true,
      unique: true,
    },
    mobile: {
      type: String,
      required: [true, 'Mobile number is required.'],
      trim: true,
      unique: true,
    },
    alternateMobile: {
      type: String,
      trim: true,
      default: '',
    },
    profilePhoto: {
      type: new mongoose.Schema(
        {
          url: { type: String, trim: true, default: '' },
          publicId: { type: String, trim: true, default: '' },
        },
        { _id: false }
      ),
      default: null,
    },
    password: {
      type: String,
      required: [true, 'Password is required.'],
      select: false,
    },
    role: {
      type: String,
      enum: ['customer', 'provider', 'admin'],
      default: 'customer',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    isMobileVerified: {
      type: Boolean,
      default: false,
    },
    refreshTokenHash: {
      type: String,
      default: null,
      select: false,
    },
    resetPasswordTokenHash: {
      type: String,
      default: null,
      select: false,
    },
    resetPasswordExpiresAt: {
      type: Date,
      default: null,
      select: false,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    collection: 'users',
    timestamps: true,
  }
);

/**
 * Returns a safe, non-sensitive representation of the user document.
 */
userSchema.methods.toSafeObject = function toSafeObject() {
  return {
    id: this._id,
    firstName: this.firstName,
    lastName: this.lastName,
    email: this.email,
    mobile: this.mobile,
    role: this.role,
  };
};

/**
 * Returns the full customer profile representation without sensitive auth/token fields.
 */
userSchema.methods.toProfileObject = function toProfileObject() {
  return {
    id: this._id,
    firstName: this.firstName,
    lastName: this.lastName,
    fullName: `${this.firstName} ${this.lastName}`.trim(),
    email: this.email,
    mobile: this.mobile,
    alternateMobile: this.alternateMobile || '',
    profilePhoto: this.profilePhoto?.url
      ? {
          url: this.profilePhoto.url,
          publicId: this.profilePhoto.publicId || '',
        }
      : null,
    role: this.role,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

const User = mongoose.model('User', userSchema);

export default User;
