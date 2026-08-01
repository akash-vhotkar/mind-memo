// Facebook Graph API — page info and like count. Key: META_ACCESS_TOKEN
// (a Page or app access token with the relevant permissions).
const pageFrom = (url) => (url.match(/facebook\.com\/([\w.-]+)/i) || [])[1] || null;

class FacebookConnector {
  platform = 'facebook';

  get enabled() {
    return Boolean(process.env.META_ACCESS_TOKEN);
  }

  async fetch(profile) {
    const page = pageFrom(profile.url);
    if (!page) return null;
    const res = await fetch(
      `https://graph.facebook.com/v19.0/${encodeURIComponent(page)}?fields=name,fan_count,about,link&access_token=${process.env.META_ACCESS_TOKEN}`
    );
    if (!res.ok) return null;
    const d = await res.json();
    return {
      platform: this.platform,
      url: profile.url,
      metrics: { likes: d.fan_count },
      summary: (d.about || '').slice(0, 300),
      fetchedAt: new Date(),
    };
  }
}

module.exports = new FacebookConnector();
