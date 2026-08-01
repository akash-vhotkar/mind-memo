const { Router } = require('express');
const policiesController = require('./controller');

const router = Router();

router.get('/:tenantId', policiesController.getByTenantId);
router.get('/:tenantId/:type', policiesController.getByType);

module.exports = router;
