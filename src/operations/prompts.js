const operationsPrompt = (corpus) => `
You are an operations analyst. From the CONTENT, extract operational details —
support channels (help center, chat, status page, hours), guarantees (warranty,
SLA, return window), company history/milestones, company size/employee count, and
the languages, currencies and markets/countries they serve. Use ONLY the content;
null/[] when absent.

Return ONLY valid JSON:
{
  "support": { "channels": [], "helpCenterUrl": null, "statusUrl": null, "hours": null, "sourceUrl": null },
  "guarantees": { "warranty": null, "sla": null, "returnWindow": null, "guarantee": null, "summary": null },
  "history": [{ "year": null, "milestone": null, "sourceUrl": null }],
  "companySize": { "employees": null, "sourceUrl": null },
  "languages": [], "currencies": [], "markets": []
}

CONTENT:
${corpus}
`.trim();

module.exports = { operationsPrompt };
