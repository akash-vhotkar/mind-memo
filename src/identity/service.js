const AspectService = require('../common/aspectService');
const Model = require('./model');
const { identityPrompt } = require('./prompts');

module.exports = new AspectService(Model, identityPrompt);
