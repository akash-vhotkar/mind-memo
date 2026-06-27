const mongoose = require('mongoose');

const domainSchema = new mongoose.Schema(
  {
    domain: { type: String, required: true },
    tenantId: { type: Number, default: () => Date.now() },
  },
  { timestamps: true }
);

domainSchema.index({ domain: 1 });

module.exports = mongoose.model('Domain', domainSchema);
