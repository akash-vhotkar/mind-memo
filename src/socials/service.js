const DeterministicAspectService = require('../common/deterministicService');
const Model = require('./model');
const { extractSocials } = require('../profile/extractor');

module.exports = new DeterministicAspectService(Model, (pages) => ({
  socialProfiles: extractSocials(pages),
}));
