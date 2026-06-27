const firecrawlService = require('./firecrawl.service');
const neo4jService = require('./neo4j.service');
const toneStyleService = require('../tone-style/service');
const linksService = require('../links/service');
const { buildGraph } = require('../utils/graphBuilder');

const crawlAndIndex = async (domain, tenantId) => {
  const baseUrl = domain.startsWith('http') ? domain : `https://${domain}`;

  await neo4jService.resetGraph();

  const pages = await firecrawlService.crawl(domain);
  await linksService.mapAndSave(domain, pages, tenantId);

  const pageUrl = pages[0]?.metadata?.url || baseUrl;
  const graph = await buildGraph(pages, baseUrl, tenantId);

  const graphContent = await neo4jService.getPageContent(pageUrl);
  const toneStyle = await toneStyleService.analyze(graphContent, pageUrl).catch(() => null);

  return { pages: pages.length, graph, toneStyle };
};

module.exports = { crawlAndIndex };
