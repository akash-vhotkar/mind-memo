const AspectService = require('../common/aspectService');
const Model = require('./model');
const { offeringsPrompt } = require('./prompts');

module.exports = new AspectService(Model, offeringsPrompt);
