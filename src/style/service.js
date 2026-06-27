const firecrawlService = require('../scrapper/firecrawl.service');
const { extractAll } = require('./extractor');
const styleModel = require('./model');

class StyleService {
  async extractAndSave(domain, tenantId) {
    const pages = await firecrawlService.crawlWithHtml(domain);

    const results = [];
    for (const page of pages) {
      const pageUrl = page.metadata?.url || domain;
      const html = page.html || '';
      const styleData = extractAll(html, pageUrl);
      await styleModel.save(pageUrl, styleData, tenantId);
      results.push({ pageUrl, ...styleData });
    }

    return results;
  }

  async getByTenantId(tenantId) {
    return styleModel.getByTenantId(tenantId);
  }
}

module.exports = new StyleService();
