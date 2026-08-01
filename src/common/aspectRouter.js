const { Router } = require('express');

// Standard read API for a domain module: GET /:tenantId. Modules needing extra
// endpoints create their own router instead of (or in addition to) this.
module.exports = (service) => {
  const router = Router();
  router.get('/:tenantId', async (req, res, next) => {
    try {
      const doc = await service.getByTenantId(req.params.tenantId);
      if (!doc) return res.status(404).json({ message: 'Not found for this tenantId' });
      res.json(doc);
    } catch (err) {
      next(err);
    }
  });
  return router;
};
