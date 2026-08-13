const AuditLog = require('../models/AuditLog');

// @desc    Get audit logs stream
// @route   GET /api/audit
const getAuditLogs = async (req, res, next) => {
  try {
    const logs = await AuditLog.find()
      .populate('userId', 'name email')
      .sort({ timestamp: -1 })
      .limit(100);

    res.json(logs);
  } catch (error) {
    next(error);
  }
};

module.exports = { getAuditLogs };
