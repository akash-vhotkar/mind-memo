// Reddit public JSON — subreddit/user about info. No key required (sets a
// descriptive User-Agent as Reddit requires).
const pathFrom = (url) => (url.match(/reddit\.com\/(r\/[\w.-]+|user\/[\w.-]+)/i) || [])[1] || null;

class RedditConnector {
  platform = 'reddit';

  get enabled() {
    return true; // public endpoint
  }

  async fetch(profile) {
    const path = pathFrom(profile.url);
    if (!path) return null;
    const res = await fetch(`https://www.reddit.com/${path}/about.json`, {
      headers: { 'User-Agent': 'mindmemo/1.0' },
    });
    if (!res.ok) return null;
    const data = (await res.json()).data || {};
    return {
      platform: this.platform,
      url: profile.url,
      metrics: { subscribers: data.subscribers, activeUsers: data.active_user_count },
      summary: (data.public_description || '').slice(0, 300),
      fetchedAt: new Date(),
    };
  }
}

module.exports = new RedditConnector();
