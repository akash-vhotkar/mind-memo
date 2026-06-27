const openaiService = require('./openai.service');
const toneStyleModel = require('./model');

class ToneStyleService {
  async analyze(content, pageUrl) {
    const toneStyle = await openaiService.analyzeToneAndStyle(content);
    await toneStyleModel.save(pageUrl, toneStyle);
    return toneStyle;
  }

  async getByPageUrl(pageUrl) {
    return toneStyleModel.getByPageUrl(pageUrl);
  }
}

module.exports = new ToneStyleService();
