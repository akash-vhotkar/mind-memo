const mongoose = require('mongoose');

// Visual brand assets: logo, OG image, key images and videos.
const schema = new mongoose.Schema(
  {
    tenantId: { type: Number, required: true, unique: true },
    logo: String,
    ogImage: String,
    images: [String],
    videos: [String],
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('BrandAssets', schema, 'brand_assets');
