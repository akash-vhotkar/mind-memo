const neo4jService = require('../scrapper/neo4j.service');

// Projects the structured profile into an entity graph (GraphRAG) so relational
// questions can be answered: Business -[:OFFERS]-> Offering, -[:SERVES]-> Industry,
// -[:LOCATED_IN]-> Location, -[:HAS_PERSON]-> Person. All nodes carry tenantId so
// the tenant-scoped resetGraph cleans them up on re-crawl.
class ProfileGraphService {
  async syncEntities(tenantId, profile = {}) {
    const session = neo4jService.getSession();
    try {
      const name =
        profile.identity?.brandName || profile.identity?.legalName || `tenant-${tenantId}`;
      await session.run(
        `MERGE (b:Business {tenantId: $tenantId}) SET b.name = $name`,
        { tenantId, name }
      );

      await this.link(session, tenantId, 'Offering', 'OFFERS',
        (profile.offerings || [])
          .filter((o) => o && o.name)
          .map((o) => ({ key: o.name, props: { name: o.name, type: o.type || '', description: o.description || '' } })));

      await this.link(session, tenantId, 'Industry', 'SERVES',
        (profile.industries || [])
          .filter(Boolean)
          .map((i) => ({ key: i, props: { name: i } })));

      const locations = [...(profile.locations || [])];
      if (profile.headquarters) locations.push({ ...profile.headquarters, type: 'hq' });
      await this.link(session, tenantId, 'Location', 'LOCATED_IN',
        locations
          .filter((l) => l && (l.city || l.fullAddress))
          .map((l) => ({
            key: l.fullAddress || `${l.city || ''},${l.country || ''}`,
            props: { name: l.fullAddress || l.city || '', city: l.city || '', region: l.region || '', country: l.country || '', type: l.type || 'branch' },
          })));

      const people = [...(profile.people || []), ...(profile.founders || [])];
      await this.link(session, tenantId, 'Person', 'HAS_PERSON',
        people
          .filter((p) => p && p.name)
          .map((p) => ({ key: p.name, props: { name: p.name, role: p.role || '', bio: p.bio || '' } })));
    } finally {
      await session.close();
    }
  }

  // label and rel are hardcoded constants above (never user input) → safe to interpolate.
  async link(session, tenantId, label, rel, items) {
    if (!items.length) return;
    await session.run(
      `MATCH (b:Business {tenantId: $tenantId})
       UNWIND $items AS it
       MERGE (n:${label} {tenantId: $tenantId, key: it.key})
       SET n += it.props
       MERGE (b)-[:${rel}]->(n)`,
      { tenantId, items }
    );
  }
}

module.exports = new ProfileGraphService();
