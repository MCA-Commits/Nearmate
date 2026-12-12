const mongoose = require('mongoose');

const searchLogSchema = new mongoose.Schema(
  {
    query: { type: String, required: true, trim: true },
    categoryName: { type: String, default: '' },
    city: { type: String, default: '' },
  },
  { timestamps: true }
);

searchLogSchema.index({ query: 1 });
searchLogSchema.index({ createdAt: 1 });

module.exports = mongoose.models.SearchLog || mongoose.model('SearchLog', searchLogSchema);
