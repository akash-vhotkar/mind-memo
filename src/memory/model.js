const mongoose = require('mongoose');

// One record per crawled page: the raw source of truth for grounding plus the
// provenance needed for incremental re-sync (contentHash) and stale removal (sourceKey).
const rawPageSchema = new mongoose.Schema(
  {
    tenantId: { type: Number, required: true },
    sourceUrl: { type: String, required: true },
    pageTitle: { type: String, default: '' },
    contentHash: { type: String, required: true },
    sourceKey: { type: String, required: true },
    markdown: { type: String, default: '' },
    chunkCount: { type: Number, default: 0 },
    crawledAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

rawPageSchema.index({ tenantId: 1, sourceUrl: 1 }, { unique: true });

module.exports = mongoose.model('RawPage', rawPageSchema);
