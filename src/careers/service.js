const AspectService = require('../common/aspectService');
const Model = require('./model');
const { careersPrompt } = require('./prompts');

module.exports = new AspectService(Model, careersPrompt);
