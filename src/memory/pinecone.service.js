const { Pinecone } = require('@pinecone-database/pinecone');

class PineconeService {
  constructor() {
    this.client = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
    this.indexName = process.env.PINECONE_INDEX || 'mindmemo';
  }

  // One namespace per tenant keeps every brand's memory isolated.
  namespace(tenantId) {
    return this.client.index(this.indexName).namespace(String(tenantId));
  }

  async upsert(tenantId, vectors) {
    if (!vectors.length) return;
    await this.namespace(tenantId).upsert(vectors);
  }

  async query(tenantId, vector, topK = 8) {
    const res = await this.namespace(tenantId).query({
      vector,
      topK,
      includeMetadata: true,
    });
    return res.matches || [];
  }

  // Remove every chunk belonging to one source page (used on re-sync so stale
  // content never lingers). All of a page's ids share the `${sourceKey}#` prefix.
  async deleteBySourceKey(tenantId, sourceKey) {
    const ns = this.namespace(tenantId);
    const ids = [];
    let paginationToken;
    do {
      const page = await ns.listPaginated({ prefix: `${sourceKey}#`, paginationToken });
      (page.vectors || []).forEach((v) => ids.push(v.id));
      paginationToken = page.pagination?.next;
    } while (paginationToken);
    if (ids.length) await ns.deleteMany(ids);
  }
}

module.exports = new PineconeService();
