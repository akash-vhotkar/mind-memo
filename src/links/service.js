const firecrawlService = require('../scrapper/firecrawl.service');
const linksModel = require('./model');

class LinksService {
  async mapAndSave(domain, crawledPages = [], tenantId) {
    const baseUrl = domain.startsWith('http') ? domain : `https://${domain}`;
    const mapLinks = await firecrawlService.map(domain);
    console.log("the map links ", mapLinks)
    // Extract URLs discovered during crawl and merge in
    const seen = new Set(mapLinks.map((l) => l.url));

    for (const page of crawledPages) {
      const url = page.metadata?.url;
      if (url && !seen.has(url)) {
        seen.add(url);
        mapLinks.push({ url, title: page.metadata?.title || '', description: '' });
      }
    }

    console.log("the domains  ", mapLinks);
    await linksModel.save(baseUrl, mapLinks, tenantId);
    return mapLinks;
  }

  async getByDomain(domain) {
    const baseUrl = domain.startsWith('http') ? domain : `https://${domain}`;
    return linksModel.getByDomain(baseUrl);
  }
}

module.exports = new LinksService();
