const enrichmentService = require('./service');

const enrich = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    if (!tenantId) return res.status(400).json({ message: 'tenantId is required' });
    const result = await enrichmentService.enrich(tenantId);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

module.exports = { enrich };
