const router = require('express').Router();
const mongoose = require('mongoose');

const User = require('../models/User');
const Vacancy = require('../models/Vacancy');
const Application = require('../models/Application');
const Resume = require('../models/Resume');
const Report = require('../models/Report');
const AuditLog = require('../models/AuditLog');
const ReferenceItem = require('../models/ReferenceItem');
const Notification = require('../models/Notification');

const { requireAdmin } = require('../middleware/adminAuth');
const { logAudit } = require('../utils/audit');
const { buildVacancyFilter, buildVacancySort } = require('../utils/vacancyQuery');
const { getPermissionsForRole, filterNavForRole, ROLE_LABELS } = require('../utils/adminNav');

function asObjectId(id) {
  if (!id) return null;
  if (!mongoose.Types.ObjectId.isValid(String(id))) return null;
  return new mongoose.Types.ObjectId(String(id));
}

// Current admin session (permissions + nav)
router.get('/me', ...requireAdmin(), async (req, res) => {
  try {
    const adminRole = req.adminUser.adminRole;
    res.json({
      user: {
        _id: req.adminUser._id,
        name: req.adminUser.name,
        email: req.adminUser.email,
        adminRole,
        adminRoleLabel: ROLE_LABELS[adminRole] || adminRole,
      },
      permissions: getPermissionsForRole(adminRole),
      nav: filterNavForRole(adminRole),
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Dashboard
router.get('/dashboard', ...requireAdmin('dashboard.view'), async (req, res) => {
  try {
    const [totalUsers, employers, candidates, activeVacancies, applications, pendingModeration, paidPlacements] = await Promise.all([
      User.countDocuments({ deletedAt: null }),
      User.countDocuments({ role: 'employer', deletedAt: null }),
      User.countDocuments({ role: 'candidate', deletedAt: null }),
      Vacancy.countDocuments({ isActive: true, hidden: { $ne: true }, status: 'approved' }),
      Application.countDocuments({}),
      Vacancy.countDocuments({ status: 'pending' }),
      Vacancy.countDocuments({ isPaidPlacement: true }),
    ]);

    // Minimal growth analytics (last 7 days)
    const from = new Date();
    from.setDate(from.getDate() - 7);
    const [newUsers7d, newVacancies7d] = await Promise.all([
      User.countDocuments({ createdAt: { $gte: from } }),
      Vacancy.countDocuments({ createdAt: { $gte: from } }),
    ]);

    res.json({
      totals: {
        totalUsers,
        employers,
        candidates,
        activeVacancies,
        applications,
        pendingModeration,
        paidPlacements,
      },
      growth: {
        windowDays: 7,
        newUsers: newUsers7d,
        newVacancies: newVacancies7d,
      },
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// User management
router.get('/users', ...requireAdmin('users.view'), async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const role = req.query.role;
    const q = req.query.q;

    const filter = { deletedAt: null };
    if (role) filter.role = role;
    if (q) {
      const regex = new RegExp(String(q), 'i');
      filter.$or = [{ name: regex }, { email: regex }];
    }

    const [users, total] = await Promise.all([
      User.find(filter).sort('-createdAt').skip(skip).limit(limit).select('-password'),
      User.countDocuments(filter),
    ]);

    res.json({
      data: users,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/users/:id', ...requireAdmin('users.view'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ error: 'Not found' });
    res.json(user);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/users/:id/activity', ...requireAdmin('users.view'), async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await User.findById(userId).select('-password');
    if (!user) return res.status(404).json({ error: 'Not found' });

    const oid = asObjectId(userId);
    const [applicationsAsCandidate, applicationsAsEmployer, auditByActor, auditOnEntity, reportsByUser] = await Promise.all([
      user.role === 'candidate'
        ? Application.find({ candidate: userId }).populate('vacancy', 'title company').sort('-createdAt').limit(15)
        : [],
      user.role === 'employer'
        ? Application.find({ employer: userId }).populate('vacancy', 'title').populate('candidate', 'name email').sort('-createdAt').limit(15)
        : [],
      AuditLog.find({ actor: userId }).sort('-createdAt').limit(20),
      oid ? AuditLog.find({ entity: 'User', entityId: oid }).sort('-createdAt').limit(20) : [],
      Report.find({ reporter: userId }).sort('-createdAt').limit(10),
    ]);

    res.json({
      user,
      applications: applicationsAsCandidate.length ? applicationsAsCandidate : applicationsAsEmployer,
      audit: [...auditByActor, ...auditOnEntity]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 25),
      reports: reportsByUser,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.patch('/users/:id/ban', ...requireAdmin('users.ban'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'Not found' });
    const before = user.toObject();
    user.banned = true;
    await user.save();
    await logAudit({
      actor: req.adminUser._id,
      action: 'user.ban',
      entity: 'User',
      entityId: user._id,
      before,
      after: user.toObject(),
    });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.patch('/users/:id/unban', ...requireAdmin('users.ban'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'Not found' });
    const before = user.toObject();
    user.banned = false;
    await user.save();
    await logAudit({
      actor: req.adminUser._id,
      action: 'user.unban',
      entity: 'User',
      entityId: user._id,
      before,
      after: user.toObject(),
    });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.patch('/users/:id/verify', ...requireAdmin('users.verify'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'Not found' });
    const before = user.toObject();
    user.verified = true;
    await user.save();
    await logAudit({
      actor: req.adminUser._id,
      action: 'user.verify',
      entity: 'User',
      entityId: user._id,
      before,
      after: user.toObject(),
    });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.delete('/users/:id', ...requireAdmin('users.ban'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'Not found' });
    const before = user.toObject();
    user.deletedAt = new Date();
    await user.save();
    await logAudit({
      actor: req.adminUser._id,
      action: 'user.soft_delete',
      entity: 'User',
      entityId: user._id,
      before,
      after: user.toObject(),
    });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Vacancy moderation
router.get('/vacancies', ...requireAdmin('vacancies.view'), async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const filter = buildVacancyFilter(req.query, { publicOnly: false });
    if (req.query.status) filter.status = req.query.status;
    if (req.query.hidden === 'true') filter.hidden = true;
    if (req.query.isActive === 'false') filter.isActive = false;

    const sort = buildVacancySort(req.query.sort);
    const [items, total] = await Promise.all([
      Vacancy.find(filter).populate('employer', 'name email').sort(sort).skip(skip).limit(limit),
      Vacancy.countDocuments(filter),
    ]);

    res.json({ data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 } });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.patch('/vacancies/:id/approve', ...requireAdmin('vacancies.moderate'), async (req, res) => {
  try {
    const v = await Vacancy.findById(req.params.id);
    if (!v) return res.status(404).json({ error: 'Not found' });
    const before = v.toObject();
    v.status = 'approved';
    v.moderationComment = '';
    v.hidden = false;
    v.publishedAt = v.publishedAt || new Date();
    await v.save();
    await logAudit({ actor: req.adminUser._id, action: 'vacancy.approve', entity: 'Vacancy', entityId: v._id, before, after: v.toObject() });
    res.json(v);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.patch('/vacancies/:id/reject', ...requireAdmin('vacancies.moderate'), async (req, res) => {
  try {
    const { comment } = req.body || {};
    const v = await Vacancy.findById(req.params.id);
    if (!v) return res.status(404).json({ error: 'Not found' });
    const before = v.toObject();
    v.status = 'rejected';
    v.moderationComment = comment || 'Отклонено модерацией';
    await v.save();
    await logAudit({ actor: req.adminUser._id, action: 'vacancy.reject', entity: 'Vacancy', entityId: v._id, before, after: v.toObject(), meta: { comment: v.moderationComment } });
    res.json(v);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.patch('/vacancies/:id/hide', ...requireAdmin('vacancies.moderate'), async (req, res) => {
  try {
    const v = await Vacancy.findById(req.params.id);
    if (!v) return res.status(404).json({ error: 'Not found' });
    const before = v.toObject();
    v.hidden = true;
    await v.save();
    await logAudit({ actor: req.adminUser._id, action: 'vacancy.hide', entity: 'Vacancy', entityId: v._id, before, after: v.toObject() });
    res.json(v);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.patch('/vacancies/:id', ...requireAdmin('vacancies.moderate'), async (req, res) => {
  try {
    const v = await Vacancy.findById(req.params.id);
    if (!v) return res.status(404).json({ error: 'Not found' });
    const before = v.toObject();
    Object.assign(v, req.body || {});
    await v.save();
    await logAudit({ actor: req.adminUser._id, action: 'vacancy.edit', entity: 'Vacancy', entityId: v._id, before, after: v.toObject() });
    res.json(v);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Resume moderation
router.get('/resumes', ...requireAdmin('resumes.view'), async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    const [items, total] = await Promise.all([
      Resume.find(filter).populate('candidate', 'name email').sort('-createdAt').skip(skip).limit(limit),
      Resume.countDocuments(filter),
    ]);
    res.json({ data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 } });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.patch('/resumes/:id/approve', ...requireAdmin('resumes.moderate'), async (req, res) => {
  try {
    const r = await Resume.findById(req.params.id);
    if (!r) return res.status(404).json({ error: 'Not found' });
    const before = r.toObject();
    r.status = 'approved';
    r.moderationComment = '';
    r.hidden = false;
    await r.save();
    await logAudit({ actor: req.adminUser._id, action: 'resume.approve', entity: 'Resume', entityId: r._id, before, after: r.toObject() });
    res.json(r);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.patch('/resumes/:id/reject', ...requireAdmin('resumes.moderate'), async (req, res) => {
  try {
    const { comment } = req.body || {};
    const r = await Resume.findById(req.params.id);
    if (!r) return res.status(404).json({ error: 'Not found' });
    const before = r.toObject();
    r.status = 'rejected';
    r.moderationComment = comment || 'Отклонено модерацией';
    await r.save();
    await logAudit({ actor: req.adminUser._id, action: 'resume.reject', entity: 'Resume', entityId: r._id, before, after: r.toObject(), meta: { comment: r.moderationComment } });
    res.json(r);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Reference items (cities, skills, etc.)
router.get('/references', ...requireAdmin('references.manage'), async (req, res) => {
  try {
    const type = req.query.type;
    const filter = {};
    if (type) filter.type = type;
    const items = await ReferenceItem.find(filter).sort({ type: 1, sortOrder: 1, label: 1 });
    res.json(items);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/references', ...requireAdmin('references.manage'), async (req, res) => {
  try {
    const item = await ReferenceItem.create(req.body);
    await logAudit({ actor: req.adminUser._id, action: 'reference.create', entity: 'ReferenceItem', entityId: item._id, after: item.toObject() });
    res.status(201).json(item);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.patch('/references/:id', ...requireAdmin('references.manage'), async (req, res) => {
  try {
    const item = await ReferenceItem.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    const before = item.toObject();
    Object.assign(item, req.body || {});
    await item.save();
    await logAudit({ actor: req.adminUser._id, action: 'reference.update', entity: 'ReferenceItem', entityId: item._id, before, after: item.toObject() });
    res.json(item);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.delete('/references/:id', ...requireAdmin('references.manage'), async (req, res) => {
  try {
    const item = await ReferenceItem.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    const before = item.toObject();
    await item.deleteOne();
    await logAudit({ actor: req.adminUser._id, action: 'reference.delete', entity: 'ReferenceItem', entityId: item._id, before, after: null });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Notifications center (CRUD minimal)
router.get('/notifications', ...requireAdmin('notifications.manage'), async (req, res) => {
  try {
    const items = await Notification.find({}).sort('-createdAt').limit(200);
    res.json(items);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/notifications', ...requireAdmin('notifications.manage'), async (req, res) => {
  try {
    const item = await Notification.create({ ...req.body, createdBy: req.adminUser._id });
    await logAudit({ actor: req.adminUser._id, action: 'notification.create', entity: 'Notification', entityId: item._id, after: item.toObject() });
    res.status(201).json(item);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.patch('/notifications/:id', ...requireAdmin('notifications.manage'), async (req, res) => {
  try {
    const item = await Notification.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    const before = item.toObject();
    Object.assign(item, req.body || {});
    await item.save();
    await logAudit({ actor: req.adminUser._id, action: 'notification.update', entity: 'Notification', entityId: item._id, before, after: item.toObject() });
    res.json(item);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Reports & abuse
router.get('/reports', ...requireAdmin('reports.view'), async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    const [items, total] = await Promise.all([
      Report.find(filter).populate('reporter', 'name email').sort('-createdAt').skip(skip).limit(limit),
      Report.countDocuments(filter),
    ]);
    res.json({ data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 } });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.patch('/reports/:id', ...requireAdmin('reports.manage'), async (req, res) => {
  try {
    const item = await Report.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    const before = item.toObject();
    Object.assign(item, req.body || {});
    item.resolvedBy = req.adminUser._id;
    await item.save();
    await logAudit({ actor: req.adminUser._id, action: 'report.update', entity: 'Report', entityId: item._id, before, after: item.toObject() });
    res.json(item);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Audit log
router.get('/audit', ...requireAdmin('audit.view'), async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 50));
    const skip = (page - 1) * limit;

    const filter = {};
    const entity = req.query.entity;
    const entityId = asObjectId(req.query.entityId);
    if (entity) filter.entity = entity;
    if (entityId) filter.entityId = entityId;

    const [items, total] = await Promise.all([
      AuditLog.find(filter).populate('actor', 'name email adminRole').sort('-createdAt').skip(skip).limit(limit),
      AuditLog.countDocuments(filter),
    ]);

    res.json({ data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 } });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;

