const mongoose = require('mongoose');

// How to reach the business directly.
const schema = new mongoose.Schema(
  {
    tenantId: { type: Number, required: true, unique: true },
    phone: String,
    email: String,
    hours: String,
    contactUrl: String,
    addresses: [String],
    sourceUrl: String,
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('Contact', schema, 'contact');
