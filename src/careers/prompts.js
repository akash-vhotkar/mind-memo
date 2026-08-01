const careersPrompt = (corpus) => `
You are a talent analyst. From the CONTENT, extract hiring info — whether they are
hiring, open roles, benefits, culture notes and the careers page link. Use ONLY the
content; null/[] when absent. Add sourceUrl when possible.

Return ONLY valid JSON:
{
  "hiring": null, "summary": null, "benefits": [], "cultureNotes": null,
  "openRoles": [{ "title": null, "location": null, "type": null, "department": null, "sourceUrl": null }],
  "careersUrl": null
}

CONTENT:
${corpus}
`.trim();

module.exports = { careersPrompt };
