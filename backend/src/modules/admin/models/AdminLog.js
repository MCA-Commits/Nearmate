import mongoose from 'mongoose';

const adminLogSchema = new mongoose.Schema(
  {
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: { type: String, required: true, trim: true },
    targetType: { type: String, default: '', trim: true },
    targetId: { type: String, default: '', trim: true },
    details: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  {
    collection: 'adminlogs',
    timestamps: true,
  }
);

const AdminLog =
  mongoose.models.AdminLog || mongoose.model('AdminLog', adminLogSchema);

export default AdminLog;
