const peoplePrompt = (corpus) => `
You are a business analyst. From the CONTENT, extract EVERY named person — founders,
leadership and team members — with their role and bio. Use ONLY the content; [] when
absent. Add sourceUrl and linkedin when present.

Return ONLY valid JSON:
{
  "founders": [{ "name": null, "role": null, "bio": null, "linkedin": null, "sourceUrl": null }],
  "team":     [{ "name": null, "role": null, "bio": null, "linkedin": null, "sourceUrl": null }]
}

CONTENT:
${corpus}
`.trim();

module.exports = { peoplePrompt };
