const { Router } = require('express');
const toneStyleController = require('./controller');

const router = Router();

router.get('/', toneStyleController.getByDomain);

module.exports = router;
