const identityPrompt = (corpus) => `
You are a business analyst. From the CONTENT, extract the company's identity —
who they are. Use ONLY the content; null/[] when absent. Add sourceUrl when possible.

Return ONLY valid JSON:
{ "legalName": null, "brandName": null, "tagline": null, "founded": null,
  "description": null, "mission": null, "vision": null, "story": null,
  "values": [], "sourceUrl": null }

CONTENT:
${corpus}
`.trim();

module.exports = { identityPrompt };
