// Base for modules that gather deterministically from links/markdown (no LLM):
// socials, documents, brand assets. Same store/retrieve contract as AspectService.
class DeterministicAspectService {
  constructor(Model, extract) {
    this.Model = Model;
    this.extract = extract;
  }

  async gather(pages = [], tenantId) {
    const data = this.extract(pages) || {};
    return this.store(tenantId, data);
  }

  async store(tenantId, data) {
    return this.Model.findOneAndReplace({ tenantId }, { tenantId, ...data }, { upsert: true, new: true }).lean();
  }

  getByTenantId(tenantId) {
    return this.Model.findOne({ tenantId: Number(tenantId) }).lean();
  }
}

module.exports = DeterministicAspectService;
