const { Router } = require('express');
const scrapperController = require('./controller');

const router = Router();

router.post('/crawl', scrapperController.crawl);
router.get('/graph', scrapperController.graph);

module.exports = router;
