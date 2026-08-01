const contentPrompt = (corpus) => `
You are a content analyst. From the CONTENT, extract their content & activity —
whether they have a blog, recent posts, press releases, media coverage, and events
or webinars (upcoming/past). Use ONLY the content; null/[] when absent.

Return ONLY valid JSON:
{
  "hasBlog": null,
  "recentPosts": [{ "title": null, "url": null, "date": null }],
  "pressReleases": [{ "title": null, "url": null, "date": null }],
  "mediaCoverage": [{ "outlet": null, "title": null, "url": null }],
  "events": [{ "name": null, "date": null, "type": null, "location": null, "url": null }]
}

CONTENT:
${corpus}
`.trim();

module.exports = { contentPrompt };
