// GitHub REST API — public repos and followers. Works unauthenticated (rate
// limited); uses GITHUB_TOKEN when present for higher limits.
const orgFrom = (url) => (url.match(/github\.com\/([\w.-]+)/i) || [])[1] || null;

class GitHubConnector {
  platform = 'github';

  get enabled() {
    return true; // public API needs no key
  }

  async fetch(profile) {
    const org = orgFrom(profile.url);
    if (!org) return null;
    const headers = { 'User-Agent': 'mindmemo', Accept: 'application/vnd.github+json' };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(org)}`, { headers });
    if (!res.ok) return null;
    const d = await res.json();
    return {
      platform: this.platform,
      url: profile.url,
      metrics: { repos: d.public_repos, followers: d.followers },
      summary: (d.bio || '').slice(0, 300),
      fetchedAt: new Date(),
    };
  }
}

module.exports = new GitHubConnector();
