const modulesRegistry = require('../modules');

// The "profile" is now the assembled view across all domain modules.
const getByTenantId = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    if (!tenantId) return res.status(400).json({ message: 'tenantId is required' });
    const profile = await modulesRegistry.assemble(tenantId);
    res.json(profile);
  } catch (err) {
    next(err);
  }
};

module.exports = { getByTenantId };
