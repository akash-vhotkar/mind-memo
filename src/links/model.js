const neo4jService = require('../scrapper/neo4j.service');

class LinksModel {
  async save(rootUrl, links, tenantId) {
    const session = neo4jService.getSession();
    try {
      await session.run(
        `MERGE (root:Page {url: $rootUrl})
         SET root.tenantId = $tenantId
         WITH root
         UNWIND $links AS l
         MERGE (u:SitemapUrl {url: l.url})
         SET u.title = coalesce(l.title, ''), u.description = coalesce(l.description, ''), u.tenantId = $tenantId
         MERGE (root)-[:HAS_URL]->(u)`,
        { rootUrl, links, tenantId }
      );
    } finally {
      await session.close();
    }
  }

  async getByDomain(rootUrl) {
    const session = neo4jService.getSession();
    try {
      const result = await session.run(
        `MATCH (root:Page {url: $rootUrl})-[:HAS_URL]->(u:SitemapUrl)
         RETURN u.url AS url, u.title AS title, u.description AS description`,
        { rootUrl }
      );
      return result.records.map((r) => ({
        url: r.get('url'),
        title: r.get('title'),
        description: r.get('description'),
      }));
    } finally {
      await session.close();
    }
  }
}

module.exports = new LinksModel();
