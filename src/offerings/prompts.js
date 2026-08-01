const offeringsPrompt = (corpus) => `
You are a business analyst. From the CONTENT, extract everything they offer and
who they serve. Use ONLY the content; [] when absent. Add sourceUrl when possible.

Return ONLY valid JSON:
{
  "products":  [{ "name": null, "type": "product", "description": null, "sourceUrl": null }],
  "services":  [{ "name": null, "type": "service", "description": null, "sourceUrl": null }],
  "industries": [], "differentiators": [], "certifications": [],
  "awards": [], "clients": [], "partners": []
}

CONTENT:
${corpus}
`.trim();

module.exports = { offeringsPrompt };
