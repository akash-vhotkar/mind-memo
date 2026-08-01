const service = require('./service');

const getByTenantId = async (req, res, next) => {
  try {
    const doc = await service.getByTenantId(req.params.tenantId);
    if (!doc) return res.status(404).json({ message: 'No products/services found for this tenantId' });
    res.json(doc);
  } catch (err) {
    next(err);
  }
};

const getByKind = async (req, res, next) => {
  try {
    const { tenantId, kind } = req.params;
    const items = await service.getByKind(tenantId, kind);
    res.json({ tenantId: Number(tenantId), kind, items });
  } catch (err) {
    next(err);
  }
};

const getPricing = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const pricing = await service.getPricing(tenantId);
    res.json({ tenantId: Number(tenantId), pricing });
  } catch (err) {
    next(err);
  }
};

module.exports = { getByTenantId, getByKind, getPricing };
