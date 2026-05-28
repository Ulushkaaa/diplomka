// server/middleware/adminAuth.js
const auth = require('./auth');
const User = require('../models/User');
const { hasPermission } = require('../utils/permissions');

function requireAdmin(permission) {
  return [
    auth,
    async (req, res, next) => {
      try {
        const user = await User.findById(req.user.id);
        if (!user || user.role !== 'admin' || user.banned || user.deletedAt) {
          return res.status(403).json({ error: 'Admin access required' });
        }
        if (!user.adminRole) {
          return res.status(403).json({ error: 'Admin role not assigned' });
        }
        if (permission && !hasPermission(user.adminRole, permission)) {
          return res.status(403).json({ error: 'Insufficient permissions' });
        }
        req.adminUser = user;
        next();
      } catch (e) {
        res.status(500).json({ error: e.message });
      }
    },
  ];
}

module.exports = { requireAdmin };
