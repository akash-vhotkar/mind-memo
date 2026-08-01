const AspectService = require('../common/aspectService');
const Model = require('./model');
const { contentPrompt } = require('./prompts');

module.exports = new AspectService(Model, contentPrompt);
