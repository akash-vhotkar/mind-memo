const { Router } = require('express');
const styleController = require('./controller');

const router = Router();

router.post('/extract', styleController.extract);
router.get('/', styleController.getByTenantId);

module.exports = router;
