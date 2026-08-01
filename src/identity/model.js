const mongoose = require('mongoose');

// "Who they are" — the business's own self-description.
const schema = new mongoose.Schema(
  {
    tenantId: { type: Number, required: true, unique: true },
    legalName: String,
    brandName: String,
    tagline: String,
    founded: String,
    description: String,
    mission: String,
    vision: String,
    story: String,
    values: [String],
    sourceUrl: String,
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('Identity', schema, 'identity');
