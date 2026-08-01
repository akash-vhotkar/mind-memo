const AspectService = require('../common/aspectService');
const Model = require('./model');
const { brandVoicePrompt } = require('./prompts');

module.exports = new AspectService(Model, brandVoicePrompt);
