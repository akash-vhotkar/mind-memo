const { OpenAI } = require('openai');
const { answerPrompt, verifyPrompt } = require('./prompts');

const EMBED_MODEL = 'text-embedding-3-small';
const ANSWER_MODEL = 'gpt-4o-mini';

class MemoryOpenAIService {
  constructor() {
    this.client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }

  async embed(input) {
    const texts = Array.isArray(input) ? input : [input];
    const res = await this.client.embeddings.create({ model: EMBED_MODEL, input: texts });
    return res.data.map((d) => d.embedding);
  }

  async generateAnswer(question, contextBlocks) {
    return this.completeJson(answerPrompt(question, contextBlocks));
  }

  async verifyAnswer(question, answer, contextBlocks) {
    return this.completeJson(verifyPrompt(question, answer, contextBlocks));
  }

  async completeJson(content) {
    const res = await this.client.chat.completions.create({
      model: ANSWER_MODEL,
      messages: [{ role: 'user', content }],
      response_format: { type: 'json_object' },
    });
    return JSON.parse(res.choices[0].message.content);
  }
}

module.exports = new MemoryOpenAIService();
