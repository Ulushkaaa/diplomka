// server/utils/permissions.js
const ROLE_PERMISSIONS = {
  super_admin: ['*'],
  moderator: [
    'dashboard.view',
    'users.view', 'users.ban', 'users.verify',
    'vacancies.view', 'vacancies.moderate',
    'resumes.view', 'resumes.moderate',
    'reports.view', 'reports.manage',
    'audit.view',
  ],
  support: [
    'dashboard.view',
    'users.view',
    'reports.view', 'reports.manage',
    'audit.view',
  ],
  finance: [
    'dashboard.view',
    'vacancies.view',
    'reports.view',
    'audit.view',
  ],
  content_manager: [
    'dashboard.view',
    'references.manage',
    'notifications.manage',
    'vacancies.view',
  ],
};

function hasPermission(adminRole, permission) {
  const perms = ROLE_PERMISSIONS[adminRole] || [];
  if (perms.includes('*')) return true;
  return perms.includes(permission);
}

module.exports = { ROLE_PERMISSIONS, hasPermission };
