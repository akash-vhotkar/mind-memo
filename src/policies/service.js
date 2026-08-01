const Policy = require('./model');
const openaiService = require('../memory/openai.service');
const { buildCorpus } = require('../profile/extractor');
const { policiesPrompt } = require('./prompts');

// Dedicated strategy for the policies domain: gather (grounded extraction),
// store (replace per tenant so stale policies drop), and retrieve.
class PoliciesService {
  // GATHER — pull every policy from the crawl corpus, then store.
  async gather(pages = [], tenantId) {
    const corpus = buildCorpus(pages);
    if (!corpus) return this.store(tenantId, []);
    const data = await openaiService.completeJson(policiesPrompt(corpus)).catch(() => ({}));
    return this.store(tenantId, Array.isArray(data.policies) ? data.policies : []);
  }

  // STORE — replace the tenant's policy set.
  async store(tenantId, policies) {
    return Policy.findOneAndReplace(
      { tenantId },
      { tenantId, policies },
      { upsert: true, new: true }
    ).lean();
  }

  // RETRIEVE — all policies for a tenant.
  getByTenantId(tenantId) {
    return Policy.findOne({ tenantId: Number(tenantId) }).lean();
  }

  // RETRIEVE — a single policy type (e.g. "privacy").
  async getByType(tenantId, type) {
    const doc = await this.getByTenantId(tenantId);
    return (doc?.policies || []).filter((p) => p.type === type);
  }
}

module.exports = new PoliciesService();
