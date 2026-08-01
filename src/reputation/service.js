const AspectService = require('../common/aspectService');
const Model = require('./model');
const { reputationPrompt } = require('./prompts');

module.exports = new AspectService(Model, reputationPrompt);
