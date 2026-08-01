const policiesService = require('./service');

const getByTenantId = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const doc = await policiesService.getByTenantId(tenantId);
    if (!doc) return res.status(404).json({ message: 'No policies found for this tenantId' });
    res.json(doc);
  } catch (err) {
    next(err);
  }
};

const getByType = async (req, res, next) => {
  try {
    const { tenantId, type } = req.params;
    const policies = await policiesService.getByType(tenantId, type);
    res.json({ tenantId: Number(tenantId), type, policies });
  } catch (err) {
    next(err);
  }
};

module.exports = { getByTenantId, getByType };
