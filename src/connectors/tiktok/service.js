// TikTok user info. The official TikTok API requires app approval and OAuth, so
// this connector is enabled only when a token is configured; broad coverage is
// otherwise better served by the unified Apify connector.
const handleFrom = (url) => (url.match(/tiktok\.com\/@([\w.-]+)/i) || [])[1] || null;

class TikTokConnector {
  platform = 'tiktok';

  get enabled() {
    return Boolean(process.env.TIKTOK_ACCESS_TOKEN);
  }

  async fetch(profile) {
    const handle = handleFrom(profile.url);
    if (!handle) return null;
    const res = await fetch(
      'https://open.tiktokapis.com/v2/user/info/?fields=display_name,follower_count,likes_count,video_count,bio_description',
      { headers: { Authorization: `Bearer ${process.env.TIKTOK_ACCESS_TOKEN}` } }
    );
    if (!res.ok) return null;
    const u = (await res.json()).data?.user;
    if (!u) return null;
    return {
      platform: this.platform,
      url: profile.url,
      metrics: { followers: u.follower_count, likes: u.likes_count, videos: u.video_count },
      summary: (u.bio_description || '').slice(0, 300),
      fetchedAt: new Date(),
    };
  }
}

module.exports = new TikTokConnector();
