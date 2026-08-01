const pineconeService = require('./pinecone.service');
const openaiService = require('./openai.service');
const neo4jService = require('../scrapper/neo4j.service');
const RawPage = require('./model');
const { chunkMarkdown, sha256 } = require('../utils/chunker');

// Below this combined confidence we abstain rather than risk an unsupported answer.
const CONFIDENCE_THRESHOLD = 0.4;

class MemoryService {
  // Ingest crawled pages into memory: chunk -> embed -> upsert to Pinecone.
  // Unchanged pages are skipped; changed pages have their old vectors removed
  // first so stale content never survives a re-sync.
  async indexPages(pages = [], tenantId) {
    let indexedPages = 0;
    let indexedChunks = 0;

    for (const page of pages) {
      const sourceUrl = page.metadata?.url;
      const markdown = page.markdown || '';
      if (!sourceUrl || !markdown.trim()) continue;

      const contentHash = sha256(markdown);
      const existing = await RawPage.findOne({ tenantId, sourceUrl });
      if (existing && existing.contentHash === contentHash) continue;

      const pageTitle = page.metadata?.title || '';
      const { sourceKey, chunks } = chunkMarkdown(markdown, { tenantId, sourceUrl, pageTitle });

      // changed page → drop old vectors before writing the new ones
      if (existing) await pineconeService.deleteBySourceKey(tenantId, sourceKey);

      if (chunks.length) {
        const embeddings = await openaiService.embed(chunks.map((c) => c.text));
        const vectors = chunks.map((c, i) => ({
          id: c.chunkId,
          values: embeddings[i],
          metadata: {
            tenantId: String(tenantId),
            sourceUrl: c.sourceUrl,
            pageTitle: c.pageTitle,
            headingPath: c.headingPath,
            text: c.text,
          },
        }));
        await pineconeService.upsert(tenantId, vectors);
      }

      await RawPage.findOneAndUpdate(
        { tenantId, sourceUrl },
        { tenantId, sourceUrl, pageTitle, contentHash, sourceKey, markdown, chunkCount: chunks.length, crawledAt: new Date() },
        { upsert: true }
      );

      indexedPages += 1;
      indexedChunks += chunks.length;
    }

    return { indexedPages, indexedChunks };
  }

  // Answer an agent's question from the tenant's memory: vector retrieval +
  // grounded, cited synthesis. Abstains when nothing relevant is stored.
  async query(tenantId, question, maxSources = 8) {
    const [embedding] = await openaiService.embed(question);
    const matches = await pineconeService.query(tenantId, embedding, maxSources);

    if (!matches.length) {
      return {
        answer: 'No information is available in memory for this business yet.',
        confidence: 0,
        citations: [],
        abstained: true,
        sources: [],
      };
    }

    const contextBlocks = matches.map((m) => ({
      sourceUrl: m.metadata?.sourceUrl,
      text: m.metadata?.text || '',
    }));

    // Hybrid: enrich the vector passages with graph structure (sections + related
    // links) for the matched pages, so relationships inform the answer too.
    const urls = [...new Set(matches.map((m) => m.metadata?.sourceUrl).filter(Boolean))];
    const graphContext = await neo4jService.getContextForUrls(urls).catch(() => []);
    const graphBlocks = graphContext
      .filter((g) => g.sections.length || g.links.length)
      .map((g) => ({
        sourceUrl: g.url,
        text: `Page structure — ${g.title}\nSections: ${g.sections.join(', ')}\nRelated links: ${g.links.join(', ')}`,
      }));

    const allBlocks = [...contextBlocks, ...graphBlocks];
    const result = await openaiService.generateAnswer(question, allBlocks);

    // Verification pass: a skeptical second look gates confidence and abstention,
    // so we never serve a plausible-but-unsupported answer.
    const check = await openaiService.verifyAnswer(question, result.answer, allBlocks).catch(() => null);
    const confidence = check ? Math.min(result.confidence ?? 0, check.confidence ?? 0) : result.confidence ?? 0;
    const abstained = result.abstained || (check && !check.supported) || confidence < CONFIDENCE_THRESHOLD;

    return {
      ...result,
      confidence,
      abstained,
      issues: check?.issues || [],
      sources: matches.map((m) => ({ url: m.metadata?.sourceUrl, score: m.score })),
    };
  }
}

module.exports = new MemoryService();
