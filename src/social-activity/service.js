const Model = require('./model');

// External module: populated by the social connectors (via enrichment).
class SocialActivityService {
  async gather() {
    return null;
  }

  async store(tenantId, accounts = []) {
    return Model.findOneAndReplace({ tenantId }, { tenantId, accounts }, { upsert: true, new: true }).lean();
  }

  getByTenantId(tenantId) {
    return Model.findOne({ tenantId: Number(tenantId) }).lean();
  }
}

module.exports = new SocialActivityService();
