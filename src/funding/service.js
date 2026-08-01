const Model = require('./model');

// External module: populated by enrichment, not the crawl.
class FundingService {
  async gather() {
    return null;
  }

  async store(tenantId, data = {}) {
    return Model.findOneAndReplace({ tenantId }, { tenantId, ...data }, { upsert: true, new: true }).lean();
  }

  getByTenantId(tenantId) {
    return Model.findOne({ tenantId: Number(tenantId) }).lean();
  }
}

module.exports = new FundingService();
