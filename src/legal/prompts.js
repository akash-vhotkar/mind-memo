const legalPrompt = (corpus) => `
You are a compliance analyst. From the CONTENT, extract legal & trust details —
registered name, company/registration number, VAT/tax id, incorporation, stock
ticker, compliance & security standards (SOC2, GDPR, HIPAA, ISO...), patents/IP,
memberships & associations, and any accessibility statement. Use ONLY the content;
null/[] when absent.

Return ONLY valid JSON:
{ "registeredName": null, "registrationNumber": null, "vatId": null, "incorporation": null,
  "stockTicker": null, "compliance": [], "patents": [], "memberships": [],
  "accessibilityStatement": null, "sourceUrl": null }

CONTENT:
${corpus}
`.trim();

module.exports = { legalPrompt };
