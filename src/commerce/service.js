const AspectService = require('../common/aspectService');
const Model = require('./model');
const { commercePrompt } = require('./prompts');

module.exports = new AspectService(Model, commercePrompt);
