const locationsService = require('./service');

const getByTenantId = async (req, res, next) => {
  try {
    const doc = await locationsService.getByTenantId(req.params.tenantId);
    if (!doc) return res.status(404).json({ message: 'No locations found for this tenantId' });
    res.json(doc);
  } catch (err) {
    next(err);
  }
};

const getByCity = async (req, res, next) => {
  try {
    const { tenantId, city } = req.params;
    const locations = await locationsService.getByCity(tenantId, city);
    res.json({ tenantId: Number(tenantId), city, locations });
  } catch (err) {
    next(err);
  }
};

module.exports = { getByTenantId, getByCity };
