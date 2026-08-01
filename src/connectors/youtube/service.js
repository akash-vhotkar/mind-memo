// YouTube Data API v3 — subscribers, views, video count. Key: YOUTUBE_API_KEY.
const handleFrom = (url) =>
  (url.match(/youtube\.com\/(@[\w.-]+)/i) || url.match(/youtube\.com\/(?:c|user)\/([\w.-]+)/i) || [])[1] || null;

class YouTubeConnector {
  platform = 'youtube';

  get enabled() {
    return Boolean(process.env.YOUTUBE_API_KEY);
  }

  async fetch(profile) {
    const handle = handleFrom(profile.url);
    if (!handle) return null;
    const param = handle.startsWith('@')
      ? `forHandle=${encodeURIComponent(handle)}`
      : `forUsername=${encodeURIComponent(handle)}`;
    const res = await fetch(
      `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&${param}&key=${process.env.YOUTUBE_API_KEY}`
    );
    if (!res.ok) throw new Error(`YouTube API ${res.status}`);
    const ch = (await res.json()).items?.[0];
    if (!ch) return null;
    return {
      platform: this.platform,
      url: profile.url,
      metrics: {
        subscribers: ch.statistics?.subscriberCount,
        views: ch.statistics?.viewCount,
        videos: ch.statistics?.videoCount,
      },
      summary: (ch.snippet?.description || '').slice(0, 300),
      fetchedAt: new Date(),
    };
  }
}

module.exports = new YouTubeConnector();
