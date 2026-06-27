const toneStyleService = require('./service');

const getByDomain = async (req, res, next) => {
  try {
    const { url } = req.query;
    console.log("the url  == ", url)
    if (!url) return res.status(400).json({ message: 'url query param is required' });
    const result = await toneStyleService.getByPageUrl(url);
    if (!result) return res.status(404).json({ message: 'No tone/style data found for this URL' });
    res.json(result);
  } catch (err) {
    next(err);
  }
};

module.exports = { getByDomain };
