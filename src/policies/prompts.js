// Dedicated gather prompt for the policies domain.
const policiesPrompt = (corpus) => `
You are a meticulous compliance analyst. From the CONTENT below, extract EVERY
published policy of this business — privacy, terms of service, returns, refunds,
shipping, warranty, cookies, SLA, acceptable use, and any other.

Rules:
- Use ONLY the content. Use [] when no policies are present. Never invent.
- Set "url" to the policy page link and "sourceUrl" to the "----- SOURCE: <url> -----"
  the policy was found on.
- "keyPoints" = up to 5 short factual bullet points from the policy.

Return ONLY valid JSON:
{
  "policies": [
    { "type": "privacy|terms|returns|refund|shipping|warranty|cookie|sla|acceptable_use|other",
      "name": null, "summary": null, "keyPoints": [], "url": null, "effectiveDate": null, "sourceUrl": null }
  ]
}

CONTENT:
${corpus}
`.trim();

module.exports = { policiesPrompt };
