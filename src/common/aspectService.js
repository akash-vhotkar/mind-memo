const openaiService = require('../memory/openai.service');
const { buildCorpus } = require('../profile/extractor');

// Base gather/store/retrieve strategy shared by uniform domain modules. Modules
// with special behaviour subclass it and override (e.g. locations geo lookup).
class AspectService {
  constructor(Model, prompt) {
    this.Model = Model;
    this.prompt = prompt;
  }

  // GATHER — grounded extraction over the crawl corpus, then store.
  async gather(pages = [], tenantId) {
    const corpus = buildCorpus(pages);
    const data = corpus && this.prompt
      ? await openaiService.completeJson(this.prompt(corpus)).catch(() => ({}))
      : {};
    return this.store(tenantId, data);
  }

  // STORE — replace per tenant so stale facts drop on every crawl.
  async store(tenantId, data) {
    return this.Model.findOneAndReplace({ tenantId }, { tenantId, ...data }, { upsert: true, new: true }).lean();
  }

  // RETRIEVE
  getByTenantId(tenantId) {
    return this.Model.findOne({ tenantId: Number(tenantId) }).lean();
  }
}

module.exports = AspectService;
