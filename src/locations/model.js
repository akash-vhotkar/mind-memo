const mongoose = require('mongoose');

const place = new mongoose.Schema(
  {
    type: String, // hq | branch | store | warehouse
    name: String,
    fullAddress: String, street: String, city: String, region: String,
    country: String, postalCode: String, lat: Number, lng: Number,
    phone: String, email: String, hours: String, sourceUrl: String,
  },
  { _id: false }
);

const schema = new mongoose.Schema(
  {
    tenantId: { type: Number, required: true, unique: true },
    headquarters: place,
    locations: [place],
    serviceArea: [String],
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('Locations', schema, 'locations');
