const Firecrawl = require('@mendable/firecrawl-js').default;

class FirecrawlService {
  constructor() {
    this.client = new Firecrawl({ apiKey: process.env.FIRECRAWL_API_KEY });
  }

  async map(domain) {
    const baseUrl = domain.startsWith('http') ? domain : `https://${domain}`;
    const result = await this.client.map(baseUrl, { limit: 50, includeSubdomains: true, sitemap: "include" });
    console.log("the result  fire crawl r -=== ", result)
    return result.links || [];
  }

  async crawlWithHtml(domain) {
    const baseUrl = domain.startsWith('http') ? domain : `https://${domain}`;
    const result = await this.client.crawl(baseUrl, {
      scrapeOptions: { formats: ['html'] },
    });
    if (result.status !== 'completed') {
      throw Object.assign(new Error('Crawl failed'), { status: 502 });
    }
    return result.data;
  }

  async crawl(domain) {
    const baseUrl = domain.startsWith('http') ? domain : `https://${domain}`;
    console.log("the baseurl to scrap", baseUrl)
    const result = await this.client.crawl(baseUrl, {
      scrapeOptions: { formats: ['markdown'] },
    });
    console.log("the crawling result  == ", result)
    if (result.status !== 'completed') {
      throw Object.assign(new Error('Crawl failed'), { status: 502 });
    }
    console.log("the result from crwaler  == ", result)
    return result.data;
  }
}

module.exports = new FirecrawlService();
