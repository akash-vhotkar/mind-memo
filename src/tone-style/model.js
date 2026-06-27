const neo4jService = require('../scrapper/neo4j.service');

class ToneStyleModel {
  async save(pageUrl, toneStyle) {
    const session = neo4jService.getSession();
    try {
      await session.run(
        `MATCH (p:Page {url: $url})
         MERGE (t:ToneStyle {pageUrl: $url})
         SET t.tone = $tone, t.style = $style, t.voice = $voice,
             t.keywords = $keywords, t.summary = $summary
         MERGE (p)-[:HAS_TONE]->(t)`,
        { url: pageUrl, ...toneStyle, keywords: toneStyle.keywords.join(', ') }
      );
    } finally {
      await session.close();
    }
  }

  async getByPageUrl(pageUrl) {
    const session = neo4jService.getSession();
    try {
      const result = await session.run(
        'MATCH (t:ToneStyle {pageUrl: $url}) RETURN properties(t) AS props',
        { url: pageUrl }
      );
      return result.records[0]?.get('props') || null;
    } finally {
      await session.close();
    }
  }
}

module.exports = new ToneStyleModel();
