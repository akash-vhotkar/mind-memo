const neo4jService = require('../scrapper/neo4j.service');

const headingRegex = /^(#{1,3})\s+(.+)$/gm;
const linkRegex = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;

const parseMarkdown = (markdown, pageUrl) => {
  const sections = [];
  const links = [];

  // Extract headings as Section nodes
  let match;
  headingRegex.lastIndex = 0;
  while ((match = headingRegex.exec(markdown)) !== null) {
    const level = match[1].length;
    const title = match[2].trim();
    sections.push({
      id: `${pageUrl}#${title.toLowerCase().replace(/\s+/g, '-')}`,
      title,
      level,
      parentUrl: pageUrl,
    });
  }

  // Extract external links
  linkRegex.lastIndex = 0;
  while ((match = linkRegex.exec(markdown)) !== null) {
    links.push({ label: match[1], url: match[2], sourceUrl: pageUrl });
  }

  return { sections, links };
};

const buildGraph = async (pages, baseUrl, tenantId) => {
  const pageNodes = [];
  const allSections = [];
  const allLinks = [];

  for (const page of pages) {
    const url = page.metadata?.url || baseUrl;
    pageNodes.push({
      url,
      title: page.metadata?.title || '',
      language: page.metadata?.language || '',
      statusCode: page.metadata?.statusCode || 200,
      tenantId,
    });

    const { sections, links } = parseMarkdown(page.markdown || '', url);
    allSections.push(...sections.map((s) => ({ ...s, tenantId })));
    allLinks.push(...links.map((l) => ({ ...l, tenantId })));
  }

  await neo4jService.savePages(pageNodes);
  await neo4jService.saveSections(allSections);
  await neo4jService.saveLinks(allLinks);

  return {
    nodes: pageNodes.length + allSections.length,
    edges: allSections.length + allLinks.length,
  };
};

module.exports = { buildGraph };
