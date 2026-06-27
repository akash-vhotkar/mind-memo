const { Router } = require('express');
const linksController = require('./controller');

const router = Router();

router.post('/map', linksController.map);
router.get('/', linksController.getByDomain);

module.exports = router;
