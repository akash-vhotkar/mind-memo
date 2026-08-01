const profilePrompt = (corpus) => `
You are a meticulous business analyst building a complete memory of a company from
its own website content. Capture EVERY detail you can find, down to minor ones.

Rules:
- Use ONLY the CONTENT below. Never invent or use outside knowledge.
- If a field is not present in the content, use null (for objects/strings) or [] (for lists).
- Where possible, set "sourceUrl" to the SOURCE url (shown as "----- SOURCE: <url> -----")
  of the page the fact came from.
- Be exhaustive: extract all people, all offerings, all policies, all locations, etc.

Return ONLY a valid JSON object with EXACTLY these keys:
{
  "identity": { "legalName": null, "brandName": null, "tagline": null, "founded": null,
                "description": null, "mission": null, "vision": null, "story": null, "values": [] },
  "founders": [{ "name": null, "role": null, "bio": null, "sourceUrl": null }],
  "people":   [{ "name": null, "role": null, "bio": null, "linkedin": null, "sourceUrl": null }],
  "offerings":[{ "name": null, "type": "product|service", "description": null, "sourceUrl": null }],
  "industries": [],
  "differentiators": [],
  "certifications": [],
  "awards": [],
  "clients": [],
  "partners": [],
  "howTheyWork": { "process": null, "methodology": null, "summary": null, "steps": [] },
  "workEthics":  { "culture": null, "ethics": null, "values": [], "summary": null },
  "policies": [{ "name": null, "type": "privacy|terms|returns|shipping|warranty|other", "summary": null, "sourceUrl": null }],
  "careers": { "hiring": null, "summary": null, "benefits": [], "cultureNotes": null,
               "openRoles": [{ "title": null, "location": null, "type": null, "sourceUrl": null }], "careersUrl": null },
  "headquarters": { "fullAddress": null, "street": null, "city": null, "region": null,
                    "country": null, "postalCode": null, "phone": null, "email": null, "hours": null, "sourceUrl": null },
  "locations": [{ "type": "hq|branch|store|warehouse", "name": null, "fullAddress": null,
                  "city": null, "region": null, "country": null, "phone": null, "hours": null, "sourceUrl": null }],
  "serviceArea": [],
  "contact": { "phone": null, "email": null, "hours": null, "contactUrl": null, "sourceUrl": null },
  "pricing": [{ "item": null, "price": null, "notes": null, "sourceUrl": null }],
  "faqs": [{ "q": null, "a": null, "sourceUrl": null }],
  "toneStyle": { "tone": null, "style": null, "voice": null, "theme": null, "keywords": [], "summary": null },
  "positioning": { "category": null, "targetCustomer": null, "valueProp": null, "priceTier": null, "summary": null },
  "competitors": [{ "name": null, "url": null, "relationship": "direct|indirect", "howWeDiffer": null, "origin": "on_site", "sourceUrl": null }]
}

Only include competitors the site itself names or compares against (origin "on_site").
Do not guess competitors from outside knowledge.

CONTENT:
${corpus}
`.trim();

// Second focused pass for the extended on-site fields, so neither prompt grows
// so large that extraction quality drops.
const extendedProfilePrompt = (corpus) => `
You are a meticulous business analyst. From the CONTENT below, extract the extended
details about the company. Use ONLY the content; use null or [] when not present.
Set "sourceUrl" to the "----- SOURCE: <url> -----" the fact came from when possible.

Return ONLY a valid JSON object with EXACTLY these keys:
{
  "socialProof": { "testimonials": [{ "quote": null, "author": null, "role": null, "sourceUrl": null }],
                   "reviews": { "rating": null, "count": null, "source": null, "sourceUrl": null },
                   "trustedBy": [], "stats": [{ "label": null, "value": null, "sourceUrl": null }] },
  "caseStudies": [{ "title": null, "client": null, "summary": null, "result": null, "sourceUrl": null }],
  "content": { "hasBlog": null, "recentPosts": [{ "title": null, "url": null, "date": null }],
               "pressReleases": [{ "title": null, "url": null, "date": null }],
               "mediaCoverage": [{ "outlet": null, "title": null, "url": null }] },
  "events": [{ "name": null, "date": null, "type": null, "location": null, "url": null }],
  "pricingPlans": [{ "name": null, "price": null, "billing": null, "features": [], "sourceUrl": null }],
  "products": [{ "name": null, "sku": null, "price": null, "availability": null, "variants": [], "specs": [{ "key": null, "value": null }], "imageUrl": null, "sourceUrl": null }],
  "promotions": [{ "title": null, "details": null, "sourceUrl": null }],
  "paymentMethods": [], "integrations": [],
  "developer": { "hasApi": null, "docsUrl": null, "sdks": [] },
  "legal": { "registeredName": null, "registrationNumber": null, "vatId": null, "incorporation": null, "stockTicker": null, "sourceUrl": null },
  "guarantees": { "warranty": null, "sla": null, "returnWindow": null, "guarantee": null, "summary": null },
  "support": { "channels": [], "helpCenterUrl": null, "statusUrl": null, "hours": null, "sourceUrl": null },
  "compliance": [], "accessibilityStatement": null, "memberships": [], "patents": [],
  "sustainability": { "summary": null, "initiatives": [], "certifications": [] },
  "history": [{ "year": null, "milestone": null, "sourceUrl": null }],
  "companySize": { "employees": null, "sourceUrl": null },
  "languages": [], "currencies": [], "markets": []
}

CONTENT:
${corpus}
`.trim();

module.exports = { profilePrompt, extendedProfilePrompt };
