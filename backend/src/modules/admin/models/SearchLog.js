import mongoose from 'mongoose';

const searchLogSchema = new mongoose.Schema(
  {
    query: { type: String, required: true, trim: true },
    categoryName: { type: String, default: '', trim: true },
    city: { type: String, default: '', trim: true },
  },
  {
    collection: 'searchlogs',
    timestamps: true,
  }
);

searchLogSchema.index({ query: 1 });
searchLogSchema.index({ createdAt: 1 });

const SearchLog =
  mongoose.models.SearchLog || mongoose.model('SearchLog', searchLogSchema);

export default SearchLog;
