const scrapperService = require('./service');
const neo4jService = require('./neo4j.service');
const domainsService = require('../domains/service');

const crawl = async (req, res, next) => {
  try {
    const { tenantId } = req.body || {};
    if (!tenantId) return res.status(400).json({ message: 'tenantId is required' });

    const record = await domainsService.getByTenantId(tenantId);
    if (!record) return res.status(404).json({ message: 'No domain found for this tenantId' });

    const result = await scrapperService.crawlAndIndex(record.domain, tenantId);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

const graph = async (req, res, next) => {
  try {
    res.json(await neo4jService.getGraph());
  } catch (err) {
    next(err);
  }
};

module.exports = { crawl, graph };
