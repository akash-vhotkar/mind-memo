const mongoose = require('mongoose');

// One document per tenant holding every published policy. Its own collection so
// the policies domain owns its storage independently of other modules.
const policySchema = new mongoose.Schema(
  {
    type: { type: String }, // privacy | terms | returns | shipping | warranty | cookie | refund | sla | acceptable_use | other
    name: String,
    summary: String,
    keyPoints: [String],
    url: String,
    effectiveDate: String,
    sourceUrl: String,
  },
  { _id: false }
);

const tenantPoliciesSchema = new mongoose.Schema(
  {
    tenantId: { type: Number, required: true, unique: true },
    policies: [policySchema],
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('Policy', tenantPoliciesSchema, 'policies');
