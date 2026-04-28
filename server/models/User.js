// server/models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, default: '' },
  authProvider: { type: String, enum: ['local', 'google'], default: 'local' },
  role: { type: String, enum: ['candidate', 'employer'], required: true },
  phone: String,
  city: String,
  skills: [String],
  avatarUrl: String,
  bio: String,
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
