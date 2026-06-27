const neo4jService = require('../scrapper/neo4j.service');

class StyleModel {
  async save(pageUrl, styleData, tenantId) {
    const session = neo4jService.getSession();
    try {
      await session.run(
        `MERGE (p:Page {url: $pageUrl})
         MERGE (s:Style {pageUrl: $pageUrl})
         SET s.tenantId       = $tenantId,
             s.colors         = $colors,
             s.fonts          = $fonts,
             s.cssAssets      = $cssAssets,
             s.imageAssets    = $imageAssets,
             s.scriptAssets   = $scriptAssets
         MERGE (p)-[:HAS_STYLE]->(s)`,
        {
          pageUrl,
          tenantId,
          colors:        styleData.colors.join(', '),
          fonts:         styleData.fonts.join(', '),
          cssAssets:     styleData.cssAssets.join(', '),
          imageAssets:   styleData.imageAssets.join(', '),
          scriptAssets:  styleData.scriptAssets.join(', '),
        }
      );
    } finally {
      await session.close();
    }
  }

  async getByTenantId(tenantId) {
    const session = neo4jService.getSession();
    try {
      const result = await session.run(
        `MATCH (s:Style {tenantId: $tenantId}) RETURN properties(s) AS props`,
        { tenantId }
      );
      return result.records.map((r) => r.get('props'));
    } finally {
      await session.close();
    }
  }
}

module.exports = new StyleModel();
