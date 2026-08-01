const mongoose = require('mongoose');

// Extended profile fields, kept out of model.js so each file stays readable.
// `sub` is the _id-less subdocument helper from model.js.
module.exports = (sub) => ({
  // --- social proof & reputation (on-site) ---
  socialProof: sub({
    testimonials: [sub({ quote: String, author: String, role: String, sourceUrl: String })],
    reviews: sub({ rating: Number, count: Number, source: String, sourceUrl: String }),
    trustedBy: [String],
    stats: [sub({ label: String, value: String, sourceUrl: String })],
  }),
  caseStudies: [sub({ title: String, client: String, summary: String, result: String, sourceUrl: String })],

  // --- content & activity (on-site) ---
  content: sub({
    hasBlog: Boolean,
    recentPosts: [sub({ title: String, url: String, date: String })],
    pressReleases: [sub({ title: String, url: String, date: String })],
    mediaCoverage: [sub({ outlet: String, title: String, url: String })],
  }),
  events: [sub({ name: String, date: String, type: String, location: String, url: String })],

  // --- commercial detail (on-site) ---
  pricingPlans: [sub({ name: String, price: String, billing: String, features: [String], sourceUrl: String })],
  products: [sub({ name: String, sku: String, price: String, availability: String, variants: [String], specs: [sub({ key: String, value: String })], imageUrl: String, sourceUrl: String })],
  promotions: [sub({ title: String, details: String, sourceUrl: String })],
  paymentMethods: [String],
  integrations: [String],
  appLinks: sub({ ios: String, android: String, sourceUrl: String }),
  developer: sub({ hasApi: Boolean, docsUrl: String, sdks: [String] }),

  // --- trust, legal & ops (on-site) ---
  legal: sub({ registeredName: String, registrationNumber: String, vatId: String, incorporation: String, stockTicker: String, sourceUrl: String }),
  guarantees: sub({ warranty: String, sla: String, returnWindow: String, guarantee: String, summary: String }),
  support: sub({ channels: [String], helpCenterUrl: String, statusUrl: String, hours: String, sourceUrl: String }),
  compliance: [String],
  accessibilityStatement: String,
  sustainability: sub({ summary: String, initiatives: [String], certifications: [String] }),
  memberships: [String],
  patents: [String],
  history: [sub({ year: String, milestone: String, sourceUrl: String })],
  companySize: sub({ employees: String, sourceUrl: String }),
  languages: [String],
  currencies: [String],
  markets: [String],

  // --- external enrichment (origin: external — off-site sources) ---
  funding: sub({ totalRaised: String, rounds: [sub({ round: String, amount: String, date: String, sourceUrl: String })], investors: [String] }),
  externalReviews: [sub({ source: String, rating: Number, count: Number, url: String })],
  externalSources: [sub({ type: String, url: String, summary: String, fetchedAt: Date })],

  // social account activity fetched via platform connectors (origin: external)
  socialActivity: [sub({ platform: String, url: String, metrics: mongoose.Schema.Types.Mixed, summary: String, fetchedAt: Date })],

  // visual brand assets (logo, press-kit media) — populated by the brand-assets module
  brandAssets: sub({ logo: String, ogImage: String, images: [String], videos: [String] }),
});
