// server/models/Vacancy.js
const mongoose = require('mongoose');

const vacancySchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  description: { type: String, required: true },
  city: String,
  salary: Number,
  salaryTo: Number,
  salaryNegotiable: { type: Boolean, default: false },
  salaryNotSpecified: { type: Boolean, default: false },
  tags: [String],
  employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  coordinates: { lat: Number, lng: Number },
  isActive: { type: Boolean, default: true },
  hidden: { type: Boolean, default: false },
  status: {
    type: String,
    enum: ['draft', 'pending', 'approved', 'rejected', 'archived'],
    default: 'approved',
  },
  moderationComment: String,
  experience: {
    type: String,
    enum: ['no_experience', '1-3', '3-6', '6+'],
    default: 'no_experience',
  },
  employmentType: {
    type: String,
    enum: ['full_time', 'part_time', 'internship', 'freelance', 'project'],
    default: 'full_time',
  },
  workFormat: {
    type: String,
    enum: ['office', 'remote', 'hybrid'],
    default: 'office',
  },
  schedule: {
    type: String,
    enum: ['5/2', 'flexible', 'shifts', 'night', 'rotational'],
    default: '5/2',
  },
  seniority: {
    type: String,
    enum: ['junior', 'middle', 'senior', 'lead'],
    default: 'middle',
  },
  companySize: {
    type: String,
    enum: ['1-10', '10-50', '50-200', '200+'],
  },
  urgentHiring: { type: Boolean, default: false },
  relocation: { type: Boolean, default: false },
  visaSponsorship: { type: Boolean, default: false },
  isPaidPlacement: { type: Boolean, default: false },
  publishedAt: { type: Date, default: Date.now },
}, { timestamps: true });

vacancySchema.index({ status: 1, hidden: 1, isActive: 1, publishedAt: -1 });
vacancySchema.index({ city: 1, salary: 1 });

module.exports = mongoose.model('Vacancy', vacancySchema);
