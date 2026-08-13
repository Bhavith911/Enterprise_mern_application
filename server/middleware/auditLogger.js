const AuditLog = require('../models/AuditLog');

const logAudit = async (userId, action, entity, entityId, details = {}) => {
  try {
    await AuditLog.create({
      userId,
      action,
      entity,
      entityId,
      details,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Audit Logging Failed:', error.message);
  }
};

module.exports = { logAudit };
