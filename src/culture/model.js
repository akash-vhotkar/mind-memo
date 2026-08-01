const mongoose = require('mongoose');

// How they work and what they stand for.
const schema = new mongoose.Schema(
  {
    tenantId: { type: Number, required: true, unique: true },
    howTheyWork: { process: String, methodology: String, summary: String, steps: [String] },
    workEthics: { culture: String, ethics: String, values: [String], summary: String },
    sustainability: { summary: String, initiatives: [String], certifications: [String] },
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('Culture', schema, 'culture');
