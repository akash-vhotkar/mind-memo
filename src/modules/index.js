// Registry of domain modules. Each module is a big, self-contained unit (own
// folder, schema, service, API). Registering one here wires it into the crawl
// gather step and the assembled profile — nothing else to change.
//
// `path` is the API mount path under /api; `service` exposes gather/getByTenantId.
const domainModules = [
  // grounded on-site (LLM)
  { key: 'identity', path: 'identity', service: require('../identity/service') },
  { key: 'people', path: 'people', service: require('../people/service') },
  { key: 'offerings', path: 'offerings', service: require('../offerings/service') },
  { key: 'productsServices', path: 'products-services', service: require('../products-services/service') },
  { key: 'locations', path: 'locations', service: require('../locations/service') },
  { key: 'contact', path: 'contact', service: require('../contact/service') },
  { key: 'policies', path: 'policies', service: require('../policies/service') },
  { key: 'careers', path: 'careers', service: require('../careers/service') },
  { key: 'reputation', path: 'reputation', service: require('../reputation/service') },
  { key: 'content', path: 'content', service: require('../content/service') },
  { key: 'commerce', path: 'commerce', service: require('../commerce/service') },
  { key: 'legal', path: 'legal', service: require('../legal/service') },
  { key: 'operations', path: 'operations', service: require('../operations/service') },
  { key: 'culture', path: 'culture', service: require('../culture/service') },
  { key: 'brandVoice', path: 'brand-voice', service: require('../brand-voice/service') },
  // grounded on-site (deterministic)
  { key: 'socials', path: 'socials', service: require('../socials/service') },
  { key: 'documents', path: 'documents', service: require('../documents/service') },
  { key: 'brandAssets', path: 'brand-assets', service: require('../brand-assets/service') },
  // external (populated by enrichment / connectors; gather is a no-op)
  { key: 'competitors', path: 'competitors', service: require('../competitors/service') },
  { key: 'funding', path: 'funding', service: require('../funding/service') },
  { key: 'socialActivity', path: 'social-activity', service: require('../social-activity/service') },
];

// Run every module's gather strategy for a crawl (independent, in parallel).
const gatherAll = async (pages, tenantId) => {
  const results = await Promise.allSettled(domainModules.map((m) => m.service.gather(pages, tenantId)));
  return results.map((r, i) => ({ key: domainModules[i].key, ok: r.status === 'fulfilled' }));
};

// Assemble all modules' stored data into one view for retrieval (profile / MCP).
const assemble = async (tenantId) => {
  const out = { tenantId: Number(tenantId) };
  await Promise.all(
    domainModules.map(async (m) => {
      const doc = await m.service.getByTenantId(tenantId).catch(() => null);
      if (doc) out[m.key] = doc;
    })
  );
  return out;
};

module.exports = { domainModules, gatherAll, assemble };
