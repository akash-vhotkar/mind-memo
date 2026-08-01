const mongoose = require('mongoose');

const testimonial = new mongoose.Schema(
  { quote: String, author: String, role: String, sourceUrl: String },
  { _id: false }
);
const caseStudy = new mongoose.Schema(
  { title: String, client: String, summary: String, result: String, sourceUrl: String },
  { _id: false }
);
const stat = new mongoose.Schema({ label: String, value: String, sourceUrl: String }, { _id: false });

// Social proof: testimonials, ratings, case studies, advertised stats.
const schema = new mongoose.Schema(
  {
    tenantId: { type: Number, required: true, unique: true },
    testimonials: [testimonial],
    reviews: { rating: Number, count: Number, source: String, sourceUrl: String },
    caseStudies: [caseStudy],
    stats: [stat],
    trustedBy: [String],
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('Reputation', schema, 'reputation');
