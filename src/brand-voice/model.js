const mongoose = require('mongoose');

// Holistic brand voice & theme across the whole site (distinct from the
// per-page tone-style module).
const schema = new mongoose.Schema(
  {
    tenantId: { type: Number, required: true, unique: true },
    tone: String,
    style: String,
    voice: String,
    theme: String,
    keywords: [String],
    summary: String,
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('BrandVoice', schema, 'brand_voice');
