// LinkedIn company data via Proxycurl (LinkedIn has no open scraping API).
// Key: PROXYCURL_API_KEY. Yields employee count, followers, description.
const isCompany = (url) => /linkedin\.com\/company\//i.test(url);

class LinkedInConnector {
  platform = 'linkedin';

  get enabled() {
    return Boolean(process.env.PROXYCURL_API_KEY);
  }

  async fetch(profile) {
    if (!isCompany(profile.url)) return null;
    const res = await fetch(
      `https://nubela.co/proxycurl/api/linkedin/company?url=${encodeURIComponent(profile.url)}`,
      { headers: { Authorization: `Bearer ${process.env.PROXYCURL_API_KEY}` } }
    );
    if (!res.ok) return null;
    const d = await res.json();
    return {
      platform: this.platform,
      url: profile.url,
      metrics: {
        employees: d.company_size_on_linkedin || d.employee_count,
        followers: d.follower_count,
      },
      summary: (d.description || '').slice(0, 300),
      fetchedAt: new Date(),
    };
  }
}

module.exports = new LinkedInConnector();
