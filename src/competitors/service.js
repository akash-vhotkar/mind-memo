const Model = require('./model');

// External module: no crawl-gather. The enrichment pipeline calls store(); the
// crawl gather() is a no-op so it slots into the registry uniformly.
class CompetitorsService {
  async gather() {
    return null; // populated externally via enrichment
  }

  async store(tenantId, competitors = []) {
    return Model.findOneAndReplace({ tenantId }, { tenantId, competitors }, { upsert: true, new: true }).lean();
  }

  getByTenantId(tenantId) {
    return Model.findOne({ tenantId: Number(tenantId) }).lean();
  }
}

module.exports = new CompetitorsService();
