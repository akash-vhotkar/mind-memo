const neo4j = require('neo4j-driver');

class Neo4jService {
  constructor() {
    this.driver = neo4j.driver(
      process.env.NEO4J_URI || 'bolt://localhost:7687',
      neo4j.auth.basic(process.env.NEO4J_USER || 'neo4j', process.env.NEO4J_PASSWORD || '')
    );
  }

  getSession() {
    return this.driver.session();
  }

  async resetGraph() {
    const session = this.getSession();
    try {
      await session.run('MATCH (n) DETACH DELETE n');
    } finally {
      await session.close();
    }
  }

  async savePages(pages) {
    const session = this.getSession();
    try {
      await session.run(
        `UNWIND $pages AS p
         MERGE (n:Page {url: p.url})
         SET n.title = p.title, n.language = p.language, n.statusCode = p.statusCode, n.tenantId = p.tenantId`,
        { pages }
      );
    } finally {
      await session.close();
    }
  }

  async saveSections(sections) {
    const session = this.getSession();
    try {
      await session.run(
        `UNWIND $sections AS s
         MERGE (sec:Section {id: s.id})
         SET sec.title = s.title, sec.level = s.level, sec.tenantId = s.tenantId
         WITH sec, s
         MATCH (parent {url: s.parentUrl})
         MERGE (parent)-[:HAS_SECTION]->(sec)`,
        { sections }
      );
    } finally {
      await session.close();
    }
  }

  async saveLinks(links) {
    if (!links.length) return;
    const session = this.getSession();
    try {
      await session.run(
        `UNWIND $links AS l
         MATCH (src {url: l.sourceUrl})
         MERGE (tgt:Link {url: l.url})
         SET tgt.label = l.label, tgt.tenantId = l.tenantId
         MERGE (src)-[:LINKS_TO]->(tgt)`,
        { links }
      );
    } finally {
      await session.close();
    }
  }

  async saveMapUrls(rootUrl, links) {
    const session = this.getSession();
    try {
      await session.run(
        `MERGE (root:Page {url: $rootUrl})
         WITH root
         UNWIND $links AS l
         MERGE (u:SitemapUrl {url: l.url})
         SET u.title = coalesce(l.title, ''), u.description = coalesce(l.description, '')
         MERGE (root)-[:HAS_URL]->(u)`,
        { rootUrl, links }
      );
    } finally {
      await session.close();
    }
  }

  async getPageContent(pageUrl) {
    const session = this.getSession();
    try {
      const result = await session.run(
        `MATCH (p:Page {url: $url})
         OPTIONAL MATCH (p)-[:HAS_SECTION]->(s:Section)
         OPTIONAL MATCH (p)-[:LINKS_TO]->(l:Link)
         RETURN p.title AS pageTitle,
                collect(DISTINCT s.title) AS sections,
                collect(DISTINCT l.label) AS links`,
        { url: pageUrl }
      );
      const row = result.records[0];
      if (!row) return '';
      const pageTitle = row.get('pageTitle') || '';
      const sections = row.get('sections').filter(Boolean);
      const links = row.get('links').filter(Boolean);
      return `Page: ${pageTitle}\nSections: ${sections.join(', ')}\nLinks: ${links.join(', ')}`;
    } finally {
      await session.close();
    }
  }

  async getGraph() {
    const session = this.getSession();
    try {
      const nodeRes = await session.run('MATCH (n) RETURN labels(n) AS labels, properties(n) AS props');
      const edgeRes = await session.run(
        'MATCH (a)-[r]->(b) RETURN labels(a)[0] AS fromLabel, properties(a) AS from, type(r) AS rel, labels(b)[0] AS toLabel, properties(b) AS to'
      );
      return {
        nodes: nodeRes.records.map((r) => ({ type: r.get('labels')[0], ...r.get('props') })),
        edges: edgeRes.records.map((r) => ({
          from: r.get('from').url || r.get('from').id,
          to: r.get('to').url || r.get('to').id,
          relation: r.get('rel'),
        })),
      };
    } finally {
      await session.close();
    }
  }
}

module.exports = new Neo4jService();
