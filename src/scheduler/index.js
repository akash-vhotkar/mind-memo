const cron = require('node-cron');
const domainsService = require('../domains/service');
const scrapperService = require('../scrapper/service');

const SCHEDULE = process.env.RECRAWL_CRON || '0 3 * * *'; // daily at 03:00 by default

// Re-crawl every known tenant so memory stays fresh. Each crawl is incremental
// (unchanged pages skipped) and self-cleaning (stale content removed).
const resyncAll = async () => {
  const domains = await domainsService.getAll();
  for (const d of domains) {
    try {
      await scrapperService.crawlAndIndex(d.domain, d.tenantId);
    } catch (err) {
      console.error(`Re-crawl failed for ${d.domain}:`, err.message);
    }
  }
};

const start = () => {
  if (process.env.RECRAWL_ENABLED !== 'true') return;
  if (!cron.validate(SCHEDULE)) {
    console.error(`Invalid RECRAWL_CRON "${SCHEDULE}" — scheduler not started`);
    return;
  }
  cron.schedule(SCHEDULE, resyncAll);
  console.log(`Re-crawl scheduler started (${SCHEDULE})`);
};

module.exports = { start, resyncAll };
