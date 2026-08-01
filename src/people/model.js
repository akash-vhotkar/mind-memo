const mongoose = require('mongoose');

const person = new mongoose.Schema(
  { name: String, role: String, bio: String, linkedin: String, sourceUrl: String },
  { _id: false }
);

// Founders, leadership and team members.
const schema = new mongoose.Schema(
  {
    tenantId: { type: Number, required: true, unique: true },
    founders: [person],
    team: [person],
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('People', schema, 'people');
