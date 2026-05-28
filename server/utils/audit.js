// server/utils/audit.js
const AuditLog = require('../models/AuditLog');

async function logAudit({ actor, action, entity, entityId, before, after, meta }) {
  try {
    await AuditLog.create({
      actor,
      action,
      entity,
      entityId,
      before: before || null,
      after: after || null,
      meta: meta || null,
    });
  } catch (e) {
    console.error('Audit log failed:', e.message);
  }
}

module.exports = { logAudit };
