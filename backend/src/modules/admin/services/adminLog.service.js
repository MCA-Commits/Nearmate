const AdminLog = require('../models/AdminLog.model');

async function recordAdminAction(adminId, action, targetType, targetId, details = {}) {
  await AdminLog.create({
    admin: adminId,
    action,
    targetType,
    targetId: targetId ? String(targetId) : '',
    details,
  });
}

module.exports = { recordAdminAction };
