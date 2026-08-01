const AspectService = require('../common/aspectService');
const Model = require('./model');
const { operationsPrompt } = require('./prompts');

module.exports = new AspectService(Model, operationsPrompt);
