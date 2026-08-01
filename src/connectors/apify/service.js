// Unified connector: runs an Apify actor to scrape a profile URL when no
// dedicated platform connector is enabled. Keys: APIFY_TOKEN + APIFY_ACTOR_ID
// (the actor that accepts a startUrls input and returns dataset items).
class ApifyConnector {
  platform = 'apify';

  get enabled() {
    return Boolean(process.env.APIFY_TOKEN && process.env.APIFY_ACTOR_ID);
  }

  async fetch(profile) {
    const res = await fetch(
      `https://api.apify.com/v2/acts/${process.env.APIFY_ACTOR_ID}/run-sync-get-dataset-items?token=${process.env.APIFY_TOKEN}`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ startUrls: [{ url: profile.url }] }),
      }
    );
    if (!res.ok) return null;
    const items = await res.json();
    const first = Array.isArray(items) ? items[0] : null;
    if (!first) return null;
    return {
      platform: profile.platform,
      url: profile.url,
      metrics: first,
      summary: '',
      fetchedAt: new Date(),
    };
  }
}

module.exports = new ApifyConnector();
