const commercePrompt = (corpus) => `
You are a commercial analyst. From the CONTENT, extract pricing, pricing plans/tiers
with their features, product details (sku, price, availability, variants, specs),
promotions, payment methods, integrations, and developer/API info. Use ONLY the
content; null/[] when absent. Add sourceUrl when possible.

Return ONLY valid JSON:
{
  "pricing": [{ "item": null, "price": null, "notes": null, "sourceUrl": null }],
  "pricingPlans": [{ "name": null, "price": null, "billing": null, "features": [], "sourceUrl": null }],
  "products": [{ "name": null, "sku": null, "price": null, "availability": null, "variants": [],
                 "specs": [{ "key": null, "value": null }], "imageUrl": null, "sourceUrl": null }],
  "promotions": [{ "title": null, "details": null, "sourceUrl": null }],
  "paymentMethods": [], "integrations": [],
  "developer": { "hasApi": null, "docsUrl": null, "sdks": [] }
}

CONTENT:
${corpus}
`.trim();

module.exports = { commercePrompt };
