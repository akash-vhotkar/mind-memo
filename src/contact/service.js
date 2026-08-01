const AspectService = require('../common/aspectService');
const Model = require('./model');
const { contactPrompt } = require('./prompts');

module.exports = new AspectService(Model, contactPrompt);
