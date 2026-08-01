const { Router } = require('express');
const memoryController = require('./controller');

const router = Router();

router.post('/query', memoryController.query);
router.post('/:tenantId/resync', memoryController.resync);

module.exports = router;
