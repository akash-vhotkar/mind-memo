const Domain = require('./model');

class DomainsService {
  async create(domain) {
    const record = await Domain.create({ domain });
    return record;
  }

  async getByTenantId(tenantId) {
    return Domain.findOne({ tenantId: Number(tenantId) });
  }

  async getAll() {
    return Domain.find().sort({ createdAt: -1 });
  }

  async getOne(id) {
    return Domain.findById(id);
  }

  async delete(id) {
    return Domain.findByIdAndDelete(id);
  }
}

module.exports = new DomainsService();
