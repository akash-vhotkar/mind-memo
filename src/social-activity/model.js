const mongoose = require('mongoose');

const activity = new mongoose.Schema(
  {
    platform: String,
    url: String,
    metrics: mongoose.Schema.Types.Mixed,
    summary: String,
    fetchedAt: Date,
  },
  { _id: false }
);

// Live social account activity. Populated by the social connectors via enrichment.
const schema = new mongoose.Schema(
  {
    tenantId: { type: Number, required: true, unique: true },
    accounts: [activity],
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('SocialActivity', schema, 'social_activity');
