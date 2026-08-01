const express = require('express');
const scrapperRouter = require('./scrapper/routes');
const toneStyleRouter = require('./tone-style/routes');
const linksRouter = require('./links/routes');
const domainsRouter = require('./domains/routes');
const styleRouter = require('./style/routes');
const memoryRouter = require('./memory/routes');
const profileRouter = require('./profile/routes');
const enrichmentRouter = require('./enrichment/routes');
const { domainModules } = require('./modules');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/scrapper', scrapperRouter);
app.use('/api/tone-style', toneStyleRouter);
app.use('/api/links', linksRouter);
app.use('/api/domains', domainsRouter);
app.use('/api/style', styleRouter);
app.use('/api/memory', memoryRouter);
app.use('/api/memory/profile', profileRouter);
app.use('/api/enrichment', enrichmentRouter);

// Each domain module exposes its own read API at /api/<path>.
domainModules.forEach((m) => app.use(`/api/${m.path}`, require(`./${m.path}/routes`)));

app.use(errorHandler);

module.exports = app;
