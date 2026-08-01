# MindMemo — Implementation Doc (Brand Memory)

> Turn a business website into a complete, accurate, queryable **memory** that any AI agent can ask questions against and get grounded, cited answers.

Status: design / pre-implementation. Author-reviewed against current code on `master`.

---

## 1. The goal, stated precisely

Given a website URL, MindMemo should:

1. **Ingest** the whole site (0 → 100% coverage) and turn it into structured, searchable knowledge about the business.
2. **Serve** that knowledge to external AI agents (ChatGPT, Perplexity, custom agents) through a clean API, so they answer questions about the brand **accurately and consistently**.
3. Keep answers **grounded and cited** — every claim traceable to a source page — so we can honestly aim at "~99% accuracy" (which in practice means: *never assert anything not present in the source, and abstain when unsure*).

"99% accuracy" is achievable only if we **never let the model answer from its own parametric memory**. Accuracy = grounding + citations + confidence-gated abstention. That principle drives most of the design below.

---

## 2. Where we are today (honest baseline)

| Capability | Status | File |
|---|---|---|
| URL discovery (map + crawl) | ✅ works | [firecrawl.service.js](../src/scrapper/firecrawl.service.js) |
| Crawl pages → markdown | ✅ works | [scrapper/service.js](../src/scrapper/service.js) |
| Store page/section/link **titles** in graph | ✅ works | [graphBuilder.js](../src/utils/graphBuilder.js), [neo4j.service.js](../src/scrapper/neo4j.service.js) |
| Tone & style profile | ✅ works | [tone-style/service.js](../src/tone-style/service.js) |
| Domain ↔ tenant mapping | ✅ works | [domains/model.js](../src/domains/model.js) |
| **Store actual page content** | ❌ missing | — |
| **Embeddings / vector store** | ❌ missing (Pinecone in env only) | — |
| **Structured business facts** | ❌ missing | — |
| **Retrieval (search) layer** | ❌ missing | — |
| **Agent query/answer API** | ❌ missing | — |
| **Citations + confidence** | ❌ missing | — |

### Bugs / blockers to fix first
- **`resetGraph()` deletes ALL tenants' data** (`MATCH (n) DETACH DELETE n`) on every crawl — see [neo4j.service.js:15](../src/scrapper/neo4j.service.js#L15). Must be tenant-scoped.
- **Crawled body content is discarded.** `graphBuilder` keeps only headings + link labels; `getPageContent` returns only titles. There is nothing to answer *from*.
- **Pinecone** is referenced in `.env.example` but is not a dependency and is never imported.
- `crawlAndIndex` analyzes tone for only `pages[0]` — fine for tone, but no per-page knowledge is stored.

---

## 3. Target architecture

Two pipelines: **Ingestion** (build memory) and **Retrieval** (serve agents).

```
                         ┌──────────────────────── INGESTION ─────────────────────────┐
  website URL  ─────►  Discover ─► Crawl ─► Chunk ─► Embed ─────────► Vector store (per-tenant namespace)
   + tenantId            (map)    (md)     (semantic)  (text-embed)         │
                            │                  │                            │
                            │                  └──► Fact extraction ─► Business Profile (Mongo) + Graph (Neo4j)
                            │                                                │
                            └──► Tone/Style ────────────────────────────────┘
                                                  + Provenance on everything (sourceUrl, crawledAt, confidence)

                         ┌──────────────────────── RETRIEVAL ─────────────────────────┐
  agent question ─►  Hybrid retrieve (vector + graph + profile) ─► Re-rank ─► Grounded answer
   + tenantId            └─────────────────────────────────────────────────► { answer, citations[], confidence }
                                                                              served via REST + MCP
```

### 3.1 Storage roles
- **MongoDB** — system of record: domains/tenants, crawl jobs, the structured **Business Profile** document, ingestion coverage state.
- **Vector store** — **Pinecone** (decided). Semantic search over content **chunks**, one **namespace per tenant**. Add `@pinecone-database/pinecone` to deps and wire the existing `PINECONE_API_KEY` / `PINECONE_INDEX` env vars.
- **Object storage** — raw crawled markdown/HTML kept verbatim as the grounding source of truth (S3/GCS, or local dir for dev).
- **Neo4j** — entity/relationship graph (GraphRAG): `(:Business)-[:OFFERS]->(:Product)`, `(:Business)-[:SERVES]->(:Industry)`, `(:Business)-[:LOCATED_IN]->(:Location)`, plus the existing page/section structure. Enables relational questions vector search can't ("do they serve X in region Y?").

Each store is **always filtered/namespaced by `tenantId`**.

---

## 4. Ingestion pipeline (detail)

A crawl becomes a **Job** (Mongo doc) with stages, so it's resumable and observable.

1. **Discover** — `firecrawl.map()` + crawl-discovered URLs → canonical URL list. Dedupe, drop non-content (assets, `/cart`, `?utm=`). Store list as the coverage denominator.
2. **Crawl** — fetch markdown per URL (existing). Store **raw markdown** per page (Mongo or object storage) — this is the source of truth for grounding.
   - **Social links**: detect social URLs (footer/header/JSON-LD `sameAs`) → `socialProfiles[]`.
   - **Public documents**: detect linked files (`.pdf`, `.docx`, brochures/catalogs/datasheets). Download to object storage, extract text (Firecrawl handles PDFs; else a PDF parser), then **chunk + embed them like any page** so their content is searchable. Record metadata in `documents[]`.
3. **Chunk** — split each page into ~500–800 token semantic chunks (by heading, with overlap). Each chunk carries `{ tenantId, sourceUrl, pageTitle, headingPath, text, crawledAt }`.
4. **Embed** — embed each chunk (`text-embedding-3-small`), upsert to vector store keyed by `chunkId`, namespaced by tenant.
5. **Extract business facts** — LLM pass over the page/site producing a **structured profile** (schema in §5) with **per-field source URL**. Run in JSON mode, one consolidated profile per tenant (merge across pages).
6. **Build graph** — write Business + Products/Services/Locations/Industries/Certifications as nodes with relationships; keep existing page/section/link structure for navigation.
7. **Tone/style** — existing, attached to profile.
8. **Provenance + coverage** — every chunk and every fact stores `sourceUrl`, `crawledAt`, and `confidence`. Job tracks `pagesDiscovered / pagesIngested / factsExtracted` → this is the literal **0→100% coverage meter**.

### Accuracy passes (this is how we earn "99%")
- **Extraction is grounded**: the fact-extraction prompt must return, per field, the exact source snippet + URL; discard any field the model can't ground.
- **Verification pass** (optional v2): a second LLM call checks each extracted fact against its cited snippet and assigns a confidence; facts below threshold are flagged "unverified", not served as fact.
- **No invention rule**: prompts explicitly instruct "use only the provided content; if absent, return null."

---

## 5. Business Profile schema (the "0→100% of business info")

One document per tenant, merged across pages. Every field is `{ value, sourceUrl, confidence, origin }` where `origin` ∈ `on_site | external | inferred` — this keeps grounded first-party facts cleanly separated from enriched/external ones.

```
BusinessProfile {
  tenantId
  identity:      { legalName, brandName, tagline, founded, description, mission, story }  // "who they are"
  offerings:     [{ name, type: product|service, description, sourceUrl }]
  industries:    [string]          // industries / markets served
  headquarters:  { fullAddress, street, city, region, country, postalCode,
                   lat, lng, phone, email, hours, sourceUrl }   // the primary office
  locations:     [{ type: hq|branch|store|warehouse, name,
                    fullAddress, street, city, region, country, postalCode,
                    lat, lng, phone, hours, sourceUrl }]          // all offices/sites
  serviceArea:   [string]          // where they operate, e.g. "Ohio", "US-wide"
  contact:       { phone, email, hours, sourceUrl }
  socialProfiles:[{ platform: linkedin|twitter|facebook|instagram|youtube|
                    tiktok|github|other, handle, url, sourceUrl }]
  documents:     [{ title, type: brochure|catalog|whitepaper|case_study|
                    datasheet|pricing|terms|annual_report|other,
                    fileUrl, fileType: pdf|docx|other, summary,
                    extractedText: bool, sourceUrl }]   // public downloadable docs
  pricing:       [{ item, price, notes, sourceUrl }]   // only if published
  certifications:[string]
  differentiators:[string]         // claims / USPs

  // --- positioning & competitive context (mostly origin: external/inferred) ---
  positioning:   { category, targetCustomer, valueProp, priceTier, summary }
  competitors:   [{ name, url, relationship: direct|indirect,
                    howWeDiffer, theirStrengths[], theirWeaknesses[],
                    origin, sourceUrl, confidence }]
  market:        { size, trends[], segment }   // optional, external
  comparisons:   [{ vsCompetitor, dimension, us, them, sourceUrl }]  // "X vs us" style facts

  faqs:          [{ q, a, sourceUrl }]
  toneStyle:     { tone, style, voice, theme, keywords[], summary }
  coverage:      { pagesDiscovered, pagesIngested, factsExtracted, lastCrawledAt, completeness% }

  // --- people & culture (on-site) ---
  founders:      [{ name, role, bio, sourceUrl }]
  people:        [{ name, role, bio, linkedin, sourceUrl }]
  howTheyWork:   { process, methodology, summary, steps[] }
  workEthics:    { culture, ethics, values[], summary }
  policies:      [{ name, type, summary, sourceUrl }]
  careers:       { hiring, summary, benefits[], cultureNotes, openRoles[], careersUrl }
  awards: [string]   clients: [string]   partners: [string]

  // --- extended on-site (see src/profile/extended.schema.js) ---
  socialProof:   { testimonials[], reviews{rating,count}, trustedBy[], stats[] }
  caseStudies:   [{ title, client, summary, result, sourceUrl }]
  content:       { hasBlog, recentPosts[], pressReleases[], mediaCoverage[] }
  events:        [{ name, date, type, location, url }]
  pricingPlans:  [{ name, price, billing, features[], sourceUrl }]
  products:      [{ name, sku, price, availability, variants[], imageUrl, sourceUrl }]
  promotions: [...]  paymentMethods: [string]  integrations: [string]
  appLinks:      { ios, android }      developer: { hasApi, docsUrl, sdks[] }
  legal:         { registeredName, registrationNumber, vatId, incorporation, stockTicker }
  guarantees:    { warranty, sla, returnWindow, guarantee, summary }
  support:       { channels[], helpCenterUrl, statusUrl, hours }
  compliance: [string]   accessibilityStatement   memberships: [string]   patents: [string]
  sustainability:{ summary, initiatives[], certifications[] }
  history:       [{ year, milestone, sourceUrl }]
  companySize:   { employees }   languages: [string]   currencies: [string]   markets: [string]

  // --- external enrichment (origin: external — off-site sources) ---
  funding:         { totalRaised, rounds[], investors[] }
  externalReviews: [{ source, rating, count, url }]
  externalSources: [{ type, url, summary, fetchedAt }]
}
```

This is the "from 0 to 100% information" — a checklist of business facts whose fill rate *is* the completeness score. The aim is to miss nothing: who they are, their people & founders, how they work, work ethics & culture, policies, careers, offerings & pricing, locations & contact, socials & documents, reputation (testimonials/reviews/case studies), legal/compliance, support, sustainability, history — plus competitive and funding context from external sources.

### Sourcing competitor & market data (accuracy note)
Competitor and market facts rarely live on the brand's own site, so they bypass the grounded on-site pipeline and need their own sourcing — handled in **Phase 4**, not v1:
- **Discover competitors**: web search (e.g. brand category + region), brand's own "vs"/comparison pages if any, and any competitors the site itself names.
- **Enrich**: crawl each competitor's site through the same ingestion pipeline (own tenant/namespace) so comparisons are grounded on *their* real content, not the model's memory.
- **Provenance discipline**: every competitive fact carries `origin: external|inferred` + `sourceUrl` + `confidence`, and the answer API labels them as such — so an agent can tell "the brand says X" apart from "a comparison we derived." Inferred claims never get served at on-site confidence.

### 5b. External enrichment & third-party providers
Some facts (funding, competitor detail, third-party reviews, accurate hours/maps) live **off** the brand's own site. We gather these through an enrichment pipeline: **web search → crawl the result → extract with `origin: external`**. This needs providers we don't have yet.

| Need | Recommended provider | Required? | Used for |
|---|---|---|---|
| Web search (discover off-site sources) | **Tavily** (RAG-friendly) or Serper.dev | **Required** for any external enrichment | competitors, news, reviews, funding |
| Crawl discovered pages | **Firecrawl** | ✅ already integrated | turning a result URL into grounded text |
| Better retrieval ranking → more accurate answers | **Cohere Rerank** | Optional, high impact | re-ranking hybrid results before synthesis |
| Geocoding (lat/lng on addresses) | Google Geocoding / Mapbox / Nominatim | Optional | map/proximity questions |
| Funding & investors | Crunchbase API | Optional | `funding` |
| LinkedIn company data (employee count, updates) | Proxycurl | Optional | `companySize`, activity |
| Google Business (hours, ratings, map) | Google Places API | Optional | `externalReviews`, hours |

**Design**: each provider sits behind a small interface and is **optional** — if its key is absent, that enrichment step no-ops and the memory simply stays on-site-only. Nothing breaks without keys. All external facts are tagged `origin: external`, carry their `sourceUrl`, and are held at lower confidence than first-party data. **Accuracy stance:** external data widens coverage but never overrides grounded on-site facts; the verification pass still applies.

### 5c. Social media connectors
We already **detect** social profile URLs from the site (`socialProfiles[]`) — no connector needed for that. To read the *content* of those accounts (posts, followers, ratings, activity), each platform needs an API connector with its own auth, cost and Terms-of-Service constraints. These are **optional and key-gated** (same no-op-without-key pattern as search).

| Platform | Connector | Auth / cost | Yields |
|---|---|---|---|
| LinkedIn | Proxycurl, or official LinkedIn Community Mgmt API | paid / app approval | employee count, company posts |
| Instagram | Instagram Graph API (Meta) | FB app + business acct + review | posts, followers |
| Facebook | Facebook Graph API (Meta) | app + page token | page info, reviews |
| X / Twitter | X API v2 | paid tiers | tweets, followers |
| Reddit | Reddit API | OAuth, free w/ limits | brand mentions |
| YouTube | YouTube Data API v3 | Google key, free quota | videos, subscribers |
| TikTok | TikTok API / Apify | approval / paid | posts |
| GitHub | GitHub REST API | free token | repos, activity |
| **Unified** | **Apify** actors | paid | scrapes most of the above via one connector |

**Recommendation**: a single **Apify** connector for breadth, plus the free official APIs (YouTube, Reddit, GitHub) where cheap. All social content is stored with `origin: external` and a `fetchedAt`, never overriding first-party site facts. Respect each platform's ToS and rate limits; cache results and refresh on the re-crawl schedule.

---

## 6. Retrieval & answer API (the actual product for agents)

### Endpoint: `POST /api/memory/query`
```
Request:  { tenantId, question, maxSources? }
Response: {
  answer,                       // grounded natural-language answer
  confidence: 0..1,
  citations: [{ url, snippet }],
  usedProfileFields: [...],     // structured facts used
  abstained: bool               // true if confidence below threshold
}
```

### How an answer is built: graph + vector together (hybrid)
No single store can answer everything, so **every query hits both and they complement each other**:

- **Vector DB (Pinecone)** answers *"what does the content say about ___"* — semantic/fuzzy questions. Returns the most relevant text **chunks** with their `sourceUrl`. This is the wording an answer is written from.
- **Graph DB (Neo4j)** answers *"how do things relate / does X connect to Y"* — structured, multi-hop, filterable questions vector search is bad at. E.g. *"do they offer custom valves AND serve Ohio?"* = traverse `(:Business)-[:OFFERS]->(:Product)` **and** `(:Business)-[:SERVES|LOCATED_IN]->(Ohio)`. Returns grounded entities/relationships + their `sourceUrl`.
- **Business Profile (Mongo)** answers direct factual lookups instantly (address, phone, hours, socials) without an LLM.

Flow:
1. **Route + retrieve in parallel** (`tenantId`-scoped):
   - **Vector**: embed the question → Pinecone top-k chunks (namespace = tenant).
   - **Graph**: extract entities/intent from the question → Cypher traversal over the tenant's subgraph → matching nodes/relationships **and the pages they came from**.
   - **Profile**: pull any directly relevant structured fields.
2. **Merge & ground**: combine results, dedupe by `sourceUrl`. The graph contributes *structure and precision* (the right entities/relations); the vector store contributes *the supporting passage text*. Graph hits expand into their source chunks so every claim has quotable evidence.
3. **Re-rank** the merged candidates (cross-encoder or LLM re-rank) → top N most relevant.
4. **Synthesize**: LLM writes the answer **only** from this retrieved context, must cite each claim's `sourceUrl`, and says "not stated on the site" when context lacks it.
5. **Confidence gate**: if best-evidence score < threshold → `abstained: true`, return what *is* known. Abstaining beats hallucinating for the accuracy target.

> Why both, concretely: ask *"who do I contact about industrial valves at their Ohio office?"* — the **graph** resolves *Ohio office → contact + the valve product line* (relationships), and the **vector store** supplies the descriptive passage about those valves. Vector alone would miss the office/product link; graph alone would lack the prose. Together → a complete, cited answer.

### Agent integration surfaces
- **REST + OpenAPI spec** (v1, decided) — works with any agent/tool-calling framework; ship this first.
- **MCP server** (`tools: search_brand_memory`, `get_business_profile`) — Phase 5; first-class integration with Claude/agent runtimes.
- Optional: `/llms.txt` + structured (JSON-LD) export the brand can host, so crawlers read clean facts directly.

---

## 7. Multi-tenancy, sync & stale-data removal

**Tenant isolation**: every query/write filtered by `tenantId`; Pinecone uses a per-tenant namespace; **stop using `resetGraph` (it wipes all tenants)** — replace with the per-page reconciliation below.

### Sync model: diff-and-reconcile, never blind-wipe
Each crawl is a versioned **Job** with a `crawlId`. On every re-crawl we **diff the new crawl against the stored state** and bring all four stores into agreement — adds, updates, and **deletes** — scoped to the tenant.

Two enablers make targeted deletes possible:
- **Stable IDs**: `chunkId = hash(tenantId + sourceUrl + headingPath + chunkIndex)`; graph nodes and profile facts keyed by `tenantId + sourceUrl`. So everything from one page can be found and removed.
- **Content hash per page**: store a hash of each page's normalized content. Unchanged hash → skip (no re-embed/re-extract); changed → reprocess.

Reconciliation per re-crawl:

| Case | Detection | Action (all stores, tenant-scoped) |
|---|---|---|
| **Page unchanged** | content hash matches | skip — no work |
| **Page changed** | hash differs | re-chunk + re-embed; **delete old chunks/vectors for that `sourceUrl`** then upsert new; re-extract facts and replace that page's contributions |
| **Page added** | URL not in prior crawl | full ingest |
| **Page removed** | URL was in prior crawl, absent now | **delete its chunks, vectors, graph nodes, and facts** |
| **Doc/social/address removed** | absent from new extraction | remove from `documents[]` / `socialProfiles[]` / `locations[]` |

So when the brand updates or deletes a page, the old information **disappears from memory** rather than lingering. Deletes are: Pinecone `delete` by `sourceUrl` metadata filter, Neo4j `DETACH DELETE` of that page's nodes `WHERE n.tenantId = $tenantId`, Mongo profile-field removal, and object-storage cleanup of the old snapshot.

### Profile re-merge
The Business Profile is **recomputed from the current crawl's facts each run**, not appended to — a fact only survives if it's still grounded in a live page. This prevents a deleted claim (old pricing, a closed office) from persisting.

### Freshness & triggers
- **Scheduled re-crawl** (cron) per tenant; cadence configurable.
- **On-demand re-sync** endpoint (`POST /api/memory/:tenantId/resync`).
- Optional: sitemap `lastmod` / `If-Modified-Since` to cheaply find changed pages.
- `lastCrawledAt` (per page and per fact) is exposed in query answers so agents know recency.

---

## 8. Phased delivery plan

**Phase 0 — Fix foundations (small, do first)**
- Tenant-scope `resetGraph` and all graph writes/reads.
- Persist raw page markdown (currently discarded).
- Remove unused Pinecone env or wire it for real.

**Phase 1 — Knowledge storage (makes memory real)**
- Chunking + embeddings + vector store (`/api/...` ingest path).
- Store chunks with provenance.
- Deliverable: site content is semantically searchable per tenant.

**Phase 2 — Retrieval & answer API (the product)**
- `POST /api/memory/query`: vector retrieve → grounded answer + citations + confidence.
- Deliverable: an agent can ask a question and get a cited answer.

**Phase 3 — Structured Business Profile**
- Fact-extraction pipeline → profile schema (§5) + coverage meter.
- `GET /api/memory/profile/:tenantId`.

**Phase 4 — GraphRAG + accuracy**
- Entity/relationship graph; hybrid retrieval (vector + graph + profile); re-rank; verification pass + confidence gating.

**Phase 5 — Agent integration & ops**
- MCP server + OpenAPI; scheduled re-crawl + change detection; observability (coverage, latency, abstain rate, citation rate).

---

## 9. Decisions (locked)
1. **Vector store**: ✅ **Pinecone** — namespace per tenant; wire existing env vars.
2. **LLM provider**: ✅ **OpenAI** (`gpt-4o-mini` for extraction/answering, `text-embedding-3-small` for embeddings) — consistent with existing code.
3. **Agent integration**: ✅ **REST + OpenAPI first**; MCP server added in Phase 5.
4. **v1 scope**: ✅ **Ship grounded + cited fast** — Phases 0–2 (searchable memory + query API with citations). Verification/confidence-gating pass comes in Phase 4. Until then, answers still require citations and abstain on empty retrieval; they just won't have the second-pass fact verification.
5. **Profile breadth**: ✅ **On-site + external** — capture every groundable on-site field, plus external enrichment (funding, competitors, third-party reviews). See §5b for providers.
6. **Brand visual style (colors/fonts)**: ✅ keep the existing `style` module **separate** (not folded into the profile).
7. **External providers**: web search (**Tavily/Serper**) is required for enrichment; Cohere Rerank / Crunchbase / Proxycurl / Google Places / geocoding are optional add-ons. Each is key-gated and no-ops when its key is absent.

### Implementation status (code)
Phases 0–5 are implemented: tenant-scoped reset, chunk+embed+Pinecone, hybrid (vector+graph) query API, exhaustive Business Profile, entity GraphRAG, verification/confidence pass, re-crawl scheduler, on-demand resync, and an MCP server. Extended on-site fields (§5) and the external enrichment module (§5b) are in progress.

---

## 10. Success metrics
- **Coverage**: % of discovered pages ingested; profile field fill-rate.
- **Grounding**: % of answers with ≥1 valid citation (target ~100%).
- **Abstention correctness**: abstains when answer truly absent (manual eval set).
- **Answer accuracy**: graded eval set per pilot brand (target the "99%" here, measured, not assumed).
- **Freshness**: max staleness between site change and memory update.
```