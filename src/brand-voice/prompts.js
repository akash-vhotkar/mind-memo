const brandVoicePrompt = (corpus) => `
You are a brand analyst. From the CONTENT, characterize the brand's overall voice
and theme across the whole site. Use ONLY the content.

Return ONLY valid JSON:
{ "tone": null, "style": null, "voice": null, "theme": null, "keywords": [], "summary": null }

CONTENT:
${corpus}
`.trim();

module.exports = { brandVoicePrompt };
