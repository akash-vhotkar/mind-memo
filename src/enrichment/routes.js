const { Router } = require('express');
const enrichmentController = require('./controller');

const router = Router();

router.post('/:tenantId', enrichmentController.enrich);

module.exports = router;
