const AspectService = require('../common/aspectService');
const Model = require('./model');
const { locationsPrompt } = require('./prompts');

// Locations adds a geo-style retrieval on top of the base strategy.
class LocationsService extends AspectService {
  async getByCity(tenantId, city) {
    const doc = await this.getByTenantId(tenantId);
    if (!doc) return [];
    const all = [doc.headquarters, ...(doc.locations || [])].filter(Boolean);
    const needle = String(city).toLowerCase();
    return all.filter((l) => (l.city || '').toLowerCase().includes(needle));
  }
}

module.exports = new LocationsService(Model, locationsPrompt);
