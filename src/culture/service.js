const AspectService = require('../common/aspectService');
const Model = require('./model');
const { culturePrompt } = require('./prompts');

module.exports = new AspectService(Model, culturePrompt);
