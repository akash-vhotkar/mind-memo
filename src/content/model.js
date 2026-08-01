const mongoose = require('mongoose');

const post = new mongoose.Schema({ title: String, url: String, date: String }, { _id: false });
const media = new mongoose.Schema({ outlet: String, title: String, url: String }, { _id: false });
const event = new mongoose.Schema(
  { name: String, date: String, type: String, location: String, url: String },
  { _id: false }
);

// Content & activity: blog, press, media coverage, events.
const schema = new mongoose.Schema(
  {
    tenantId: { type: Number, required: true, unique: true },
    hasBlog: Boolean,
    recentPosts: [post],
    pressReleases: [post],
    mediaCoverage: [media],
    events: [event],
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('Content', schema, 'content');
