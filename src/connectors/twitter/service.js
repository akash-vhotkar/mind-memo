// X (Twitter) API v2 — public metrics for a handle. Key: TWITTER_BEARER_TOKEN.
const RESERVED = new Set(['home', 'share', 'intent', 'i', 'search', 'hashtag']);
const handleFrom = (url) => (url.match(/(?:twitter\.com|x\.com)\/([A-Za-z0-9_]+)/i) || [])[1] || null;

class TwitterConnector {
  platform = 'twitter';

  get enabled() {
    return Boolean(process.env.TWITTER_BEARER_TOKEN);
  }

  async fetch(profile) {
    const handle = handleFrom(profile.url);
    if (!handle || RESERVED.has(handle.toLowerCase())) return null;
    const res = await fetch(
      `https://api.twitter.com/2/users/by/username/${handle}?user.fields=public_metrics,description`,
      { headers: { Authorization: `Bearer ${process.env.TWITTER_BEARER_TOKEN}` } }
    );
    if (!res.ok) throw new Error(`X API ${res.status}`);
    const u = (await res.json()).data;
    if (!u) return null;
    return {
      platform: this.platform,
      url: profile.url,
      metrics: u.public_metrics,
      summary: (u.description || '').slice(0, 300),
      fetchedAt: new Date(),
    };
  }
}

module.exports = new TwitterConnector();
