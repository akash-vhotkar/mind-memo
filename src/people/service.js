const AspectService = require('../common/aspectService');
const Model = require('./model');
const { peoplePrompt } = require('./prompts');

module.exports = new AspectService(Model, peoplePrompt);
