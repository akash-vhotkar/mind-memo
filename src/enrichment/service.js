const Profile = require('../profile/model');
const searchService = require('./search.service');
const socialConnectors = require('../connectors');
const openaiService = require('../memory/openai.service');
const { enrichmentPrompt } = require('./prompts');
const { socialSummaryPrompt } = require('../connectors/prompts');

const QUERIES = (brand) => [
  `${brand} company funding investors`,
  `${brand} reviews ratings`,
  `${brand} competitors alternatives`,
];

// Gathers off-site facts (competitors, funding, third-party reviews) via web
// search and merges them into the profile, tagged origin: external. No-ops
// cleanly when no search provider is configured.
class EnrichmentService {
  async enrich(tenantId) {
    if (!searchService.enabled && !socialConnectors.anyEnabled()) {
      return { enabled: false, message: 'No external provider configured (set a search key and/or social connector keys).' };
    }

    const profile = await Profile.findOne({ tenantId: Number(tenantId) });
    if (!profile) throw Object.assign(new Error('No profile found for this tenantId'), { status: 404 });

    const brand = profile.identity?.brandName || profile.identity?.legalName;
    if (!brand) return { enabled: true, message: 'Profile has no brand name to enrich from.' };

    const social = await this.collectSocial(brand, profile.socialProfiles);

    if (!searchService.enabled) {
      await Profile.updateOne({ tenantId: Number(tenantId) }, { $set: { socialActivity: social } });
      return { enabled: true, brand, socialAccounts: social.length, socialActivity: social };
    }

    const found = [];
    for (const q of QUERIES(brand)) {
      const results = await searchService.search(q, 4).catch(() => []);
      found.push(...results);
    }

    const seen = new Set();
    const sources = found.filter((s) => s.url && !seen.has(s.url) && seen.add(s.url)).slice(0, 10);
    if (!sources.length) return { enabled: true, brand, sourcesUsed: 0, message: 'No external sources found.' };

    const facts = await openaiService.completeJson(enrichmentPrompt(brand, sources));
    const externalSources = sources.map((s) => ({
      type: 'web', url: s.url, summary: (s.title || '').slice(0, 200), fetchedAt: new Date(),
    }));

    const update = {
      competitors: facts.competitors?.length ? facts.competitors : profile.competitors,
      funding: facts.funding || profile.funding,
      externalReviews: facts.externalReviews?.length ? facts.externalReviews : profile.externalReviews,
      externalSources,
      socialActivity: social,
    };
    await Profile.updateOne({ tenantId: Number(tenantId) }, { $set: update });

    return { enabled: true, brand, sourcesUsed: sources.length, socialAccounts: social.length, ...update };
  }

  // Fetch live metrics for each detected social account and attach a short,
  // grounded summary derived only from those metrics.
  async collectSocial(brand, socialProfiles = []) {
    if (!socialConnectors.anyEnabled() || !socialProfiles.length) return [];
    const activity = await socialConnectors.collect(socialProfiles).catch(() => []);
    if (!activity.length) return [];
    const { summary } = await openaiService.completeJson(socialSummaryPrompt(brand, activity)).catch(() => ({}));
    if (summary) activity[0] = { ...activity[0], summary: activity[0].summary || summary };
    return activity;
  }
}

module.exports = new EnrichmentService();
