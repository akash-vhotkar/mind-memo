const DeterministicAspectService = require('../common/deterministicService');
const Model = require('./model');
const { extractDocuments, extractAppLinks } = require('../profile/extractor');

module.exports = new DeterministicAspectService(Model, (pages) => ({
  documents: extractDocuments(pages),
  appLinks: extractAppLinks(pages) || undefined,
}));
