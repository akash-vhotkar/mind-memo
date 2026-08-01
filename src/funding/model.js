const mongoose = require('mongoose');

const round = new mongoose.Schema(
  { round: String, amount: String, date: String, sourceUrl: String },
  { _id: false }
);

// Funding & investors. Populated by the enrichment pipeline (origin: external).
const schema = new mongoose.Schema(
  {
    tenantId: { type: Number, required: true, unique: true },
    totalRaised: String,
    rounds: [round],
    investors: [String],
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('Funding', schema, 'funding');
