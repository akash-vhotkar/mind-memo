// Prompt for turning raw social-account metrics into a short, factual summary.
const socialSummaryPrompt = (brand, activity) => {
  const data = activity
    .map((a) => `${a.platform} (${a.url}): metrics=${JSON.stringify(a.metrics)} bio="${a.summary || ''}"`)
    .join('\n');

  return `
Summarize the social media presence of "${brand}" in 2-4 factual sentences using
ONLY the data below (followers, posts, etc.). Do not invent numbers.

Return ONLY valid JSON: { "summary": "..." }

DATA:
${data}
`.trim();
};

module.exports = { socialSummaryPrompt };
