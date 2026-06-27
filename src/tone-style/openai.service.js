const { OpenAI } = require('openai');
const { toneAndStylePrompt } = require('./prompts');

class OpenAIService {
  constructor() {
    this.client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }

  async analyzeToneAndStyle(content) {
    const response = await this.client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: toneAndStylePrompt(content) }],
      response_format: { type: 'json_object' },
    });
    return JSON.parse(response.choices[0].message.content);
  }
}

module.exports = new OpenAIService();
