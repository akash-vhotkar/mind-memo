const DeterministicAspectService = require('../common/deterministicService');
const Model = require('./model');
const { extractBrandAssets } = require('./extractor');

module.exports = new DeterministicAspectService(Model, (pages) => extractBrandAssets(pages));
