// server/utils/adminNav.js — nav items with required permissions
const { hasPermission } = require('./permissions');

const ADMIN_NAV = [
  { path: 'dashboard', label: 'Dashboard', permission: 'dashboard.view' },
  { path: 'users', label: 'Пользователи', permission: 'users.view' },
  { path: 'vacancies', label: 'Вакансии', permission: 'vacancies.view' },
  { path: 'resumes', label: 'Резюме', permission: 'resumes.view' },
  { path: 'reports', label: 'Жалобы', permission: 'reports.view' },
  { path: 'references', label: 'Справочники', permission: 'references.manage' },
  { path: 'notifications', label: 'Уведомления', permission: 'notifications.manage' },
  { path: 'audit', label: 'Audit log', permission: 'audit.view' },
];

const ROLE_LABELS = {
  super_admin: 'Super Admin',
  moderator: 'Moderator',
  support: 'Support',
  finance: 'Finance',
  content_manager: 'Content Manager',
};

const ROLE_DESCRIPTIONS = {
  super_admin: 'Полный доступ ко всем разделам и действиям.',
  moderator: 'Модерация вакансий и резюме, управление пользователями (ban/verify), жалобы, audit.',
  support: 'Просмотр пользователей, обработка жалоб, audit (без модерации контента).',
  finance: 'Dashboard, просмотр вакансий (в т.ч. paid placements), жалобы, audit.',
  content_manager: 'Справочники, уведомления, просмотр вакансий, dashboard.',
};

function getPermissionsForRole(adminRole) {
  const { ROLE_PERMISSIONS } = require('./permissions');
  const perms = ROLE_PERMISSIONS[adminRole] || [];
  if (perms.includes('*')) {
    return [
      'dashboard.view', 'users.view', 'users.ban', 'users.verify',
      'vacancies.view', 'vacancies.moderate', 'resumes.view', 'resumes.moderate',
      'reports.view', 'reports.manage', 'references.manage', 'notifications.manage', 'audit.view',
    ];
  }
  return perms;
}

function filterNavForRole(adminRole) {
  return ADMIN_NAV.filter(item => hasPermission(adminRole, item.permission));
}

module.exports = {
  ADMIN_NAV,
  ROLE_LABELS,
  ROLE_DESCRIPTIONS,
  getPermissionsForRole,
  filterNavForRole,
};
