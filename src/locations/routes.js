const { Router } = require('express');
const locationsController = require('./controller');

const router = Router();

router.get('/:tenantId', locationsController.getByTenantId);
router.get('/:tenantId/city/:city', locationsController.getByCity);

module.exports = router;
