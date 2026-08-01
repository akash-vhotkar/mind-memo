const mongoose = require('mongoose');

const schema = new mongoose.Schema(
  {
    tenantId: { type: Number, required: true, unique: true },
    socialProfiles: [
      new mongoose.Schema(
        { platform: String, handle: String, url: String, sourceUrl: String },
        { _id: false }
      ),
    ],
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('Socials', schema, 'socials');
