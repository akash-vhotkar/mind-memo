const openaiService = require('./openai.service');
const graphService = require('./graph.service');
const Profile = require('./model');
const { extractSocials, extractDocuments, extractAppLinks, buildCorpus } = require('./extractor');

// Fields that count toward the 0->100% completeness meter.
const TRACKED_FIELDS = [
  'identity', 'founders', 'people', 'offerings', 'industries', 'differentiators',
  'certifications', 'awards', 'clients', 'partners', 'howTheyWork', 'workEthics',
  'policies', 'careers', 'headquarters', 'locations', 'serviceArea', 'contact',
  'socialProfiles', 'documents', 'pricing', 'faqs', 'toneStyle', 'positioning',
  'socialProof', 'caseStudies', 'content', 'events', 'pricingPlans', 'products',
  'promotions', 'paymentMethods', 'integrations', 'appLinks', 'developer', 'legal',
  'guarantees', 'support', 'compliance', 'accessibilityStatement', 'memberships',
  'patents', 'sustainability', 'history', 'companySize', 'languages', 'currencies',
  'markets', 'funding', 'externalReviews',
];

const isFilled = (val) => {
  if (val === null || val === undefined || val === '') return false;
  if (Array.isArray(val)) return val.length > 0;
  if (typeof val === 'object') return Object.values(val).some(isFilled);
  return true;
};

const computeCoverage = (profile, pagesIngested) => {
  const fieldsFilled = TRACKED_FIELDS.filter((f) => isFilled(profile[f])).length;
  const totalFields = TRACKED_FIELDS.length;
  return {
    pagesIngested,
    fieldsFilled,
    totalFields,
    completeness: Math.round((fieldsFilled / totalFields) * 100),
    lastCrawledAt: new Date(),
  };
};

class ProfileService {
  // Build the full business profile from crawled pages and (re)save it. Socials
  // and documents are detected deterministically from links; the rest is an
  // exhaustive grounded LLM extraction. Overwrites so stale facts never persist.
  async buildAndSave(pages = [], tenantId) {
    const corpus = buildCorpus(pages);
    const [facts, extended] = corpus
      ? await Promise.all([
          openaiService.extractProfile(corpus),
          openaiService.extractExtended(corpus).catch(() => ({})),
        ])
      : [{}, {}];

    const socialProfiles = extractSocials(pages);
    const documents = extractDocuments(pages);
    const appLinks = extractAppLinks(pages);

    const merged = { ...facts, ...extended, socialProfiles, documents };
    if (appLinks) merged.appLinks = appLinks;
    merged.coverage = computeCoverage(merged, pages.length);

    const saved = await Profile.findOneAndUpdate(
      { tenantId },
      { tenantId, ...merged },
      { upsert: true, new: true, setDefaultsOnInsert: true, overwrite: true }
    );

    await graphService.syncEntities(tenantId, merged).catch(() => null);
    return saved;
  }

  async getByTenantId(tenantId) {
    return Profile.findOne({ tenantId: Number(tenantId) });
  }
}

module.exports = new ProfileService();
