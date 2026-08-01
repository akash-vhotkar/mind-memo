const mongoose = require('mongoose');

const spec = new mongoose.Schema({ key: String, value: String }, { _id: false });

// A single sellable item — product or service — with its pricing inline.
const item = new mongoose.Schema(
  {
    kind: String, // product | service
    name: String,
    description: String,
    category: String,
    sku: String,
    price: String,
    pricingModel: String, // one-time | subscription | hourly | quote | free
    currency: String,
    availability: String,
    features: [String],
    variants: [String],
    specs: [spec],
    imageUrl: String,
    url: String,
    sourceUrl: String,
  },
  { _id: false }
);

const schema = new mongoose.Schema(
  {
    tenantId: { type: Number, required: true, unique: true },
    items: [item],
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('ProductsServices', schema, 'products_services');
