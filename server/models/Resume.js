// server/models/Resume.js
const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  candidate: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  summary: String,
  skills: [String],
  experienceYears: Number,
  city: String,
  status: {
    type: String,
    enum: ['draft', 'pending', 'approved', 'rejected', 'archived'],
    default: 'pending',
  },
  moderationComment: String,
  hidden: { type: Boolean, default: false },
  spamScore: { type: Number, default: 0 },
  duplicateHash: String,
}, { timestamps: true });

module.exports = mongoose.model('Resume', resumeSchema);
