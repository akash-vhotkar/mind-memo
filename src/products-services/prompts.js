const productsServicesPrompt = (corpus) => `
You are a catalog analyst. From the CONTENT, extract EVERY product and service the
business offers, each WITH its pricing. Use ONLY the content; null/[] when absent.
Set "kind" to "product" or "service". Add sourceUrl when possible.

For pricing: capture the listed "price" exactly as shown, the "pricingModel"
(one-time | subscription | hourly | quote | free) and "currency" when stated.

Return ONLY valid JSON:
{
  "items": [
    { "kind": "product|service", "name": null, "description": null, "category": null,
      "sku": null, "price": null, "pricingModel": null, "currency": null,
      "availability": null, "features": [], "variants": [],
      "specs": [{ "key": null, "value": null }], "imageUrl": null, "url": null, "sourceUrl": null }
  ]
}

CONTENT:
${corpus}
`.trim();

module.exports = { productsServicesPrompt };
