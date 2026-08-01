const contactPrompt = (corpus) => `
You are a business analyst. From the CONTENT, extract the business's direct contact
details. Use ONLY the content; null/[] when absent. Add sourceUrl when possible.

Return ONLY valid JSON:
{ "phone": null, "email": null, "hours": null, "contactUrl": null, "addresses": [], "sourceUrl": null }

CONTENT:
${corpus}
`.trim();

module.exports = { contactPrompt };
