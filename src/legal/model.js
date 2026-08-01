const mongoose = require('mongoose');

// Trust & legal: registration, compliance, IP, memberships, accessibility.
const schema = new mongoose.Schema(
  {
    tenantId: { type: Number, required: true, unique: true },
    registeredName: String,
    registrationNumber: String,
    vatId: String,
    incorporation: String,
    stockTicker: String,
    compliance: [String], // SOC2, GDPR, HIPAA, ISO, ...
    patents: [String],
    memberships: [String],
    accessibilityStatement: String,
    sourceUrl: String,
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('Legal', schema, 'legal');
