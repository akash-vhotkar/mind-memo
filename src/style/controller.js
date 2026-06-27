const styleService = require('./service');
const domainsService = require('../domains/service');

const extract = async (req, res, next) => {
  try {
    const { tenantId } = req.body || {};
    if (!tenantId) return res.status(400).json({ message: 'tenantId is required' });

    const record = await domainsService.getByTenantId(tenantId);
    if (!record) return res.status(404).json({ message: 'No domain found for this tenantId' });

    const results = await styleService.extractAndSave(record.domain, tenantId);
    res.json({ domain: record.domain, tenantId, pages: results.length, results });
  } catch (err) {
    next(err);
  }
};

const getByTenantId = async (req, res, next) => {
  try {
    const { tenantId } = req.query;
    if (!tenantId) return res.status(400).json({ message: 'tenantId query param is required' });

    const styles = await styleService.getByTenantId(Number(tenantId));
    res.json({ tenantId, total: styles.length, styles });
  } catch (err) {
    next(err);
  }
};

module.exports = { extract, getByTenantId };
