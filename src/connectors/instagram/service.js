// Instagram Graph API (business discovery). Keys: META_ACCESS_TOKEN +
// IG_BUSINESS_ACCOUNT_ID (your linked IG business account id).
const handleFrom = (url) => (url.match(/instagram\.com\/([\w.-]+)/i) || [])[1] || null;

class InstagramConnector {
  platform = 'instagram';

  get enabled() {
    return Boolean(process.env.META_ACCESS_TOKEN && process.env.IG_BUSINESS_ACCOUNT_ID);
  }

  async fetch(profile) {
    const handle = handleFrom(profile.url);
    if (!handle) return null;
    const fields = `business_discovery.username(${handle}){followers_count,media_count,biography}`;
    const res = await fetch(
      `https://graph.facebook.com/v19.0/${process.env.IG_BUSINESS_ACCOUNT_ID}?fields=${encodeURIComponent(fields)}&access_token=${process.env.META_ACCESS_TOKEN}`
    );
    if (!res.ok) return null;
    const bd = (await res.json()).business_discovery;
    if (!bd) return null;
    return {
      platform: this.platform,
      url: profile.url,
      metrics: { followers: bd.followers_count, posts: bd.media_count },
      summary: (bd.biography || '').slice(0, 300),
      fetchedAt: new Date(),
    };
  }
}

module.exports = new InstagramConnector();
