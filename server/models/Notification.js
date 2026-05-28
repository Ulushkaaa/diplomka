// server/models/Notification.js
const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  type: { type: String, enum: ['email', 'system', 'announcement'], default: 'system' },
  title: { type: String, required: true },
  body: { type: String, required: true },
  audience: { type: String, enum: ['all', 'candidates', 'employers', 'admins'], default: 'all' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  sentAt: Date,
  status: { type: String, enum: ['draft', 'scheduled', 'sent'], default: 'draft' },
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
