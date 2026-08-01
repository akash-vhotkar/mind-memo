const reputationPrompt = (corpus) => `
You are a brand analyst. From the CONTENT, extract social proof — testimonials,
review ratings/counts, case studies, advertised stats (e.g. "10,000+ customers"),
and "trusted by" names. Use ONLY the content; null/[] when absent. Add sourceUrl.

Return ONLY valid JSON:
{
  "testimonials": [{ "quote": null, "author": null, "role": null, "sourceUrl": null }],
  "reviews": { "rating": null, "count": null, "source": null, "sourceUrl": null },
  "caseStudies": [{ "title": null, "client": null, "summary": null, "result": null, "sourceUrl": null }],
  "stats": [{ "label": null, "value": null, "sourceUrl": null }],
  "trustedBy": []
}

CONTENT:
${corpus}
`.trim();

module.exports = { reputationPrompt };
