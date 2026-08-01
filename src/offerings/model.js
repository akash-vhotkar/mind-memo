const mongoose = require('mongoose');

const item = new mongoose.Schema(
  { name: String, type: String, description: String, sourceUrl: String },
  { _id: false }
);

// What they sell and who they serve.
const schema = new mongoose.Schema(
  {
    tenantId: { type: Number, required: true, unique: true },
    products: [item],
    services: [item],
    industries: [String],
    differentiators: [String],
    certifications: [String],
    awards: [String],
    clients: [String],
    partners: [String],
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('Offerings', schema, 'offerings');
