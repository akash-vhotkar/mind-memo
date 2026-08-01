const mongoose = require('mongoose');

const competitor = new mongoose.Schema(
  {
    name: String,
    url: String,
    relationship: String, // direct | indirect
    howWeDiffer: String,
    origin: { type: String, default: 'external' }, // external | inferred | on_site
    sourceUrl: String,
  },
  { _id: false }
);

// Competitive context. Populated by the enrichment pipeline (origin: external).
const schema = new mongoose.Schema(
  {
    tenantId: { type: Number, required: true, unique: true },
    competitors: [competitor],
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('Competitors', schema, 'competitors');
