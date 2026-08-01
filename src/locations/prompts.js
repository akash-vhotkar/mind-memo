const locationsPrompt = (corpus) => `
You are a business analyst. From the CONTENT, extract the headquarters and ALL
offices/sites, plus the areas they serve. Use ONLY the content; null/[] when absent.
Add sourceUrl when possible.

Return ONLY valid JSON:
{
  "headquarters": { "type": "hq", "name": null, "fullAddress": null, "street": null,
                    "city": null, "region": null, "country": null, "postalCode": null,
                    "phone": null, "email": null, "hours": null, "sourceUrl": null },
  "locations": [{ "type": "branch|store|warehouse", "name": null, "fullAddress": null,
                  "city": null, "region": null, "country": null, "phone": null, "hours": null, "sourceUrl": null }],
  "serviceArea": []
}

CONTENT:
${corpus}
`.trim();

module.exports = { locationsPrompt };
