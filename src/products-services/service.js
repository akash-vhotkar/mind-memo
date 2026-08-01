const AspectService = require('../common/aspectService');
const Model = require('./model');
const { productsServicesPrompt } = require('./prompts');

// Catalog of products & services with pricing. Adds retrieval by kind and a
// pricing-only view on top of the base strategy.
class ProductsServicesService extends AspectService {
  async getByKind(tenantId, kind) {
    const doc = await this.getByTenantId(tenantId);
    return (doc?.items || []).filter((i) => i.kind === kind);
  }

  async getPricing(tenantId) {
    const doc = await this.getByTenantId(tenantId);
    return (doc?.items || [])
      .filter((i) => i.price || i.pricingModel)
      .map((i) => ({ name: i.name, kind: i.kind, price: i.price, pricingModel: i.pricingModel, currency: i.currency, sourceUrl: i.sourceUrl }));
  }
}

module.exports = new ProductsServicesService(Model, productsServicesPrompt);
