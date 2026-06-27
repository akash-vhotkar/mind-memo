const domainsService = require('./service');

const create = async (req, res, next) => {
  try {
    const { domain } = req.body || {};
    if (!domain) return res.status(400).json({ message: 'domain is required' });
    const record = await domainsService.create(domain);
    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
};

const getAll = async (req, res, next) => {
  try {
    const domains = await domainsService.getAll();
    res.json({ total: domains.length, domains });
  } catch (err) {
    next(err);
  }
};

const getOne = async (req, res, next) => {
  try {
    const record = await domainsService.getOne(req.params.id);
    if (!record) return res.status(404).json({ message: 'Domain not found' });
    res.json(record);
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const record = await domainsService.delete(req.params.id);
    if (!record) return res.status(404).json({ message: 'Domain not found' });
    res.json({ message: 'Deleted', id: req.params.id });
  } catch (err) {
    next(err);
  }
};

module.exports = { create, getAll, getOne, remove };
