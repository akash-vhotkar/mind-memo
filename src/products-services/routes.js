const { Router } = require('express');
const controller = require('./controller');

const router = Router();

router.get('/:tenantId', controller.getByTenantId);
router.get('/:tenantId/pricing', controller.getPricing);
router.get('/:tenantId/kind/:kind', controller.getByKind);

module.exports = router;
