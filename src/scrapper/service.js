const firecrawlService = require('./firecrawl.service');
const neo4jService = require('./neo4j.service');
const toneStyleService = require('../tone-style/service');
const linksService = require('../links/service');
const memoryService = require('../memory/service');
const profileGraphService = require('../profile/graph.service');
const modulesRegistry = require('../modules');
const { buildGraph } = require('../utils/graphBuilder');

// Map the assembled per-module profile into the flat shape the entity graph needs.
const forGraph = (p = {}) => ({
  identity: p.identity,
  offerings: [
    ...(p.offerings?.products || []),
    ...(p.offerings?.services || []),
    ...(p.productsServices?.items || []),
  ],
  industries: p.offerings?.industries || [],
  headquarters: p.locations?.headquarters,
  locations: p.locations?.locations || [],
  founders: p.people?.founders || [],
  people: p.people?.team || [],
});

const crawlAndIndex = async (domain, tenantId) => {
  const baseUrl = domain.startsWith('http') ? domain : `https://${domain}`;

  await neo4jService.resetGraph(tenantId);

  const pages = await firecrawlService.crawl(domain);
  await linksService.mapAndSave(domain, pages, tenantId);

  const pageUrl = pages[0]?.metadata?.url || baseUrl;
  const graph = await buildGraph(pages, baseUrl, tenantId);

  const graphContent = await neo4jService.getPageContent(pageUrl);
  const toneStyle = await toneStyleService.analyze(graphContent, pageUrl).catch(() => null);

  const memory = await memoryService.indexPages(pages, tenantId);

  // Every domain module gathers its own slice, then we assemble + project to graph.
  const modules = await modulesRegistry.gatherAll(pages, tenantId);
  const profile = await modulesRegistry.assemble(tenantId);
  await profileGraphService.syncEntities(tenantId, forGraph(profile)).catch(() => null);

  return { pages: pages.length, graph, toneStyle, memory, modules };
};

module.exports = { crawlAndIndex };
