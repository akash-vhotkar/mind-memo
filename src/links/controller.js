const linksService = require('./service');
const domainsService = require('../domains/service');

const map = async (req, res, next) => {
  try {
    const { tenantId } = req.body || {};
    if (!tenantId) return res.status(400).json({ message: 'tenantId is required' });

    const record = await domainsService.getByTenantId(tenantId);
    if (!record) return res.status(404).json({ message: 'No domain found for this tenantId' });

    const links = await linksService.mapAndSave(record.domain, [], tenantId);
    console.log("the links  ==", links);
    res.json({ domain: record.domain, tenantId, total: links.length, links });
  } catch (err) {
    next(err);
  }
};

const getByDomain = async (req, res, next) => {
  try {
    const { domain } = req.query;
    if (!domain) return res.status(400).json({ message: 'domain query param is required' });
    const links = await linksService.getByDomain(domain);
    res.json({ domain, total: links.length, links });
  } catch (err) {
    next(err);
  }
};

module.exports = { map, getByDomain };
