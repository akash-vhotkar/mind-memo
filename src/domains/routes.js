const { Router } = require('express');
const domainsController = require('./controller');

const router = Router();

router.post('/', domainsController.create);
router.get('/', domainsController.getAll);
router.get('/:id', domainsController.getOne);
router.delete('/:id', domainsController.remove);

module.exports = router;
