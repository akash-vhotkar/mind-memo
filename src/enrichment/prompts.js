const enrichmentPrompt = (brand, sources) => {
  const content = sources
    .map((s, i) => `[${i + 1}] ${s.url}\n${(s.content || '').slice(0, 3000)}`)
    .join('\n\n');

  return `
You are a business researcher. From the EXTERNAL SOURCES below about "${brand}",
extract competitors, funding, and third-party reviews. These are OFF-SITE sources,
so set "origin" to "external" on competitors. Use ONLY the sources; use null or []
when not present. Always include the source url.

Return ONLY a valid JSON object:
{
  "competitors": [{ "name": null, "url": null, "relationship": "direct|indirect", "howWeDiffer": null, "origin": "external", "sourceUrl": null }],
  "funding": { "totalRaised": null, "rounds": [{ "round": null, "amount": null, "date": null, "sourceUrl": null }], "investors": [] },
  "externalReviews": [{ "source": null, "rating": null, "count": null, "url": null }]
}

EXTERNAL SOURCES:
${content}
`.trim();
};

module.exports = { enrichmentPrompt };
