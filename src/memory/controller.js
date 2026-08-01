const memoryService = require('./service');
const domainsService = require('../domains/service');
const scrapperService = require('../scrapper/service');

const query = async (req, res, next) => {
  try {
    const { tenantId, question, maxSources } = req.body || {};
    if (!tenantId) return res.status(400).json({ message: 'tenantId is required' });
    if (!question) return res.status(400).json({ message: 'question is required' });
    const result = await memoryService.query(tenantId, question, maxSources);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

// On-demand re-sync: re-crawl this tenant's site and refresh memory.
const resync = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const record = await domainsService.getByTenantId(tenantId);
    if (!record) return res.status(404).json({ message: 'No domain found for this tenantId' });
    const result = await scrapperService.crawlAndIndex(record.domain, record.tenantId);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

module.exports = { query, resync };
