// server/models/ReferenceItem.js
const mongoose = require('mongoose');

const referenceItemSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['city', 'skill', 'category', 'specialization', 'employment_type', 'schedule'],
    required: true,
  },
  label: { type: String, required: true },
  value: { type: String, required: true },
  sortOrder: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

referenceItemSchema.index({ type: 1, value: 1 }, { unique: true });

module.exports = mongoose.model('ReferenceItem', referenceItemSchema);
