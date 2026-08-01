const mongoose = require('mongoose');
const extendedFields = require('./extended.schema');

const sub = (def) => new mongoose.Schema(def, { _id: false });

// One exhaustive memory document per tenant. The goal is to miss nothing about
// the business — who they are, their people, how they work, what they sell,
// where they are, their policies, culture, tone and theme. Recomputed from the
// live crawl each run so stale facts never persist.
const profileSchema = new mongoose.Schema(
  {
    tenantId: { type: Number, required: true, unique: true },

    identity: sub({
      legalName: String,
      brandName: String,
      tagline: String,
      founded: String,
      description: String,
      mission: String,
      vision: String,
      story: String,
      values: [String],
    }),

    // founders, leadership and any named people / team members
    people: [sub({ name: String, role: String, bio: String, linkedin: String, sourceUrl: String })],
    founders: [sub({ name: String, role: String, bio: String, sourceUrl: String })],

    offerings: [sub({ name: String, type: String, description: String, sourceUrl: String })],
    industries: [String],
    differentiators: [String],
    certifications: [String],
    awards: [String],
    clients: [String],
    partners: [String],

    // how the business operates day to day
    howTheyWork: sub({ process: String, methodology: String, summary: String, steps: [String] }),
    workEthics: sub({ culture: String, ethics: String, values: [String], summary: String }),

    policies: [sub({ name: String, type: String, summary: String, sourceUrl: String })],

    careers: sub({
      hiring: Boolean,
      summary: String,
      benefits: [String],
      cultureNotes: String,
      openRoles: [sub({ title: String, location: String, type: String, sourceUrl: String })],
      careersUrl: String,
    }),

    headquarters: sub({
      fullAddress: String, street: String, city: String, region: String,
      country: String, postalCode: String, lat: Number, lng: Number,
      phone: String, email: String, hours: String, sourceUrl: String,
    }),
    locations: [sub({
      type: String, name: String, fullAddress: String, street: String,
      city: String, region: String, country: String, postalCode: String,
      lat: Number, lng: Number, phone: String, hours: String, sourceUrl: String,
    })],
    serviceArea: [String],

    contact: sub({ phone: String, email: String, hours: String, contactUrl: String, sourceUrl: String }),
    socialProfiles: [sub({ platform: String, handle: String, url: String, sourceUrl: String })],
    documents: [sub({ title: String, type: String, fileUrl: String, fileType: String, summary: String, sourceUrl: String })],
    pricing: [sub({ item: String, price: String, notes: String, sourceUrl: String })],

    faqs: [sub({ q: String, a: String, sourceUrl: String })],

    // brand voice and look — holistic across the whole site
    toneStyle: sub({
      tone: String, style: String, voice: String, theme: String,
      keywords: [String], summary: String,
    }),

    // competitive context (origin: external/inferred — populated in Phase 4)
    positioning: sub({ category: String, targetCustomer: String, valueProp: String, priceTier: String, summary: String }),
    competitors: [sub({ name: String, url: String, relationship: String, howWeDiffer: String, origin: String, sourceUrl: String })],

    coverage: sub({
      pagesIngested: Number,
      fieldsFilled: Number,
      totalFields: Number,
      completeness: Number,
      lastCrawledAt: Date,
    }),

    ...extendedFields(sub),
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('BusinessProfile', profileSchema);
