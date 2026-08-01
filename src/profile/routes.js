const { Router } = require('express');
const profileController = require('./controller');

const router = Router();

router.get('/:tenantId', profileController.getByTenantId);

module.exports = router;
