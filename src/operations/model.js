const mongoose = require('mongoose');

const milestone = new mongoose.Schema({ year: String, milestone: String, sourceUrl: String }, { _id: false });

// How they operate: support, guarantees, history, scale, reach.
const schema = new mongoose.Schema(
  {
    tenantId: { type: Number, required: true, unique: true },
    support: { channels: [String], helpCenterUrl: String, statusUrl: String, hours: String, sourceUrl: String },
    guarantees: { warranty: String, sla: String, returnWindow: String, guarantee: String, summary: String },
    history: [milestone],
    companySize: { employees: String, sourceUrl: String },
    languages: [String],
    currencies: [String],
    markets: [String],
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('Operations', schema, 'operations');
