// server/models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, default: '' },
  authProvider: { type: String, enum: ['local', 'google'], default: 'local' },
  role: { type: String, enum: ['candidate', 'employer', 'admin'], required: true },
  adminRole: {
    type: String,
    enum: ['super_admin', 'moderator', 'support', 'finance', 'content_manager'],
    default: null,
  },
  phone: String,
  city: String,
  skills: [String],
  avatarUrl: String,
  bio: String,
  companySize: String,
  banned: { type: Boolean, default: false },
  verified: { type: Boolean, default: false },
  deletedAt: Date,
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
