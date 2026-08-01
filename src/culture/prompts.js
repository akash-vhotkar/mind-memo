const culturePrompt = (corpus) => `
You are a culture analyst. From the CONTENT, extract how the business works and what
it stands for — their process/methodology, work ethics & culture & values, and any
sustainability/CSR/ESG initiatives. Use ONLY the content; null/[] when absent.

Return ONLY valid JSON:
{
  "howTheyWork": { "process": null, "methodology": null, "summary": null, "steps": [] },
  "workEthics": { "culture": null, "ethics": null, "values": [], "summary": null },
  "sustainability": { "summary": null, "initiatives": [], "certifications": [] }
}

CONTENT:
${corpus}
`.trim();

module.exports = { culturePrompt };
