const mongoose = require('mongoose');

const spec = new mongoose.Schema({ key: String, value: String }, { _id: false });
const product = new mongoose.Schema(
  { name: String, sku: String, price: String, availability: String, variants: [String], specs: [spec], imageUrl: String, sourceUrl: String },
  { _id: false }
);
const plan = new mongoose.Schema(
  { name: String, price: String, billing: String, features: [String], sourceUrl: String },
  { _id: false }
);
const pricingItem = new mongoose.Schema({ item: String, price: String, notes: String, sourceUrl: String }, { _id: false });
const promo = new mongoose.Schema({ title: String, details: String, sourceUrl: String }, { _id: false });

// Commercial detail: pricing, plans, product specs, promotions, payments, integrations.
const schema = new mongoose.Schema(
  {
    tenantId: { type: Number, required: true, unique: true },
    pricing: [pricingItem],
    pricingPlans: [plan],
    products: [product],
    promotions: [promo],
    paymentMethods: [String],
    integrations: [String],
    developer: { hasApi: Boolean, docsUrl: String, sdks: [String] },
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('Commerce', schema, 'commerce');
