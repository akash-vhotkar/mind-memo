const toneAndStylePrompt = (content) => `
You are a brand analyst. Analyze the tone and writing style of the content below.
Return ONLY a valid JSON object with these fields:
{
  "tone": "e.g. professional, casual, friendly, authoritative, playful",
  "style": "e.g. descriptive, persuasive, informative, conversational",
  "voice": "e.g. first-person, second-person, third-person",
  "keywords": ["top 5 recurring theme words"],
  "summary": "one sentence describing the brand communication style"
}

Content:
${content}
`.trim();

module.exports = { toneAndStylePrompt };
