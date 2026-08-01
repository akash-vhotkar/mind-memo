const mongoose = require('mongoose');

const role = new mongoose.Schema(
  { title: String, location: String, type: String, department: String, sourceUrl: String },
  { _id: false }
);

// Hiring, open roles, benefits and culture notes.
const schema = new mongoose.Schema(
  {
    tenantId: { type: Number, required: true, unique: true },
    hiring: Boolean,
    summary: String,
    benefits: [String],
    cultureNotes: String,
    openRoles: [role],
    careersUrl: String,
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('Careers', schema, 'careers');
