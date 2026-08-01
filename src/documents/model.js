const mongoose = require('mongoose');

const doc = new mongoose.Schema(
  { title: String, type: String, fileUrl: String, fileType: String, summary: String, sourceUrl: String },
  { _id: false }
);

const schema = new mongoose.Schema(
  {
    tenantId: { type: Number, required: true, unique: true },
    documents: [doc],
    appLinks: { ios: String, android: String, sourceUrl: String },
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('Documents', schema, 'documents');
