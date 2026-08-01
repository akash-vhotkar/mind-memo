const { OpenAI } = require('openai');
const { profilePrompt, extendedProfilePrompt } = require('./prompts');

const MODEL = 'gpt-4o-mini';

class ProfileOpenAIService {
  constructor() {
    this.client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }

  async extractProfile(corpus) {
    return this.complete(profilePrompt(corpus));
  }

  async extractExtended(corpus) {
    return this.complete(extendedProfilePrompt(corpus));
  }

  async complete(content) {
    const res = await this.client.chat.completions.create({
      model: MODEL,
      messages: [{ role: 'user', content }],
      response_format: { type: 'json_object' },
    });
    return JSON.parse(res.choices[0].message.content);
  }
}

module.exports = new ProfileOpenAIService();
