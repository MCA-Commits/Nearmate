import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: '', trim: true },
    icon: { type: String, default: 'other', trim: true },
    services: [{ type: String, trim: true }],
    isActive: { type: Boolean, default: true },
  },
  {
    collection: 'categories',
    timestamps: true,
  }
);

const Category =
  mongoose.models.Category || mongoose.model('Category', categorySchema);

export default Category;
