// Pluggable web search behind one interface. Auto-selects a provider from env;
// if no key is configured it stays disabled and enrichment simply no-ops.
const PROVIDER =
  process.env.ENRICH_SEARCH_PROVIDER ||
  (process.env.TAVILY_API_KEY ? 'tavily' : process.env.SERPER_API_KEY ? 'serper' : null);

class SearchService {
  get enabled() {
    return Boolean(PROVIDER);
  }

  async search(query, maxResults = 5) {
    if (PROVIDER === 'tavily') return this.tavily(query, maxResults);
    if (PROVIDER === 'serper') return this.serper(query, maxResults);
    return [];
  }

  async tavily(query, maxResults) {
    const res = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        api_key: process.env.TAVILY_API_KEY,
        query,
        max_results: maxResults,
        include_raw_content: true,
      }),
    });
    if (!res.ok) throw new Error(`Tavily search failed (${res.status})`);
    const data = await res.json();
    return (data.results || []).map((r) => ({ title: r.title, url: r.url, content: r.raw_content || r.content || '' }));
  }

  async serper(query, maxResults) {
    const res = await fetch('https://google.serper.dev/search', {
      method: 'POST',
      headers: { 'X-API-KEY': process.env.SERPER_API_KEY, 'content-type': 'application/json' },
      body: JSON.stringify({ q: query }),
    });
    if (!res.ok) throw new Error(`Serper search failed (${res.status})`);
    const data = await res.json();
    return (data.organic || []).slice(0, maxResults).map((r) => ({ title: r.title, url: r.link, content: r.snippet || '' }));
  }
}

module.exports = new SearchService();
