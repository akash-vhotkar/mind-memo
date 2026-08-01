const linkRegex = /\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)/g;
const bareUrlRegex = /https?:\/\/[^\s)>\]]+/g;

const SOCIAL_PLATFORMS = [
  { platform: 'linkedin', match: /linkedin\.com/i },
  { platform: 'twitter', match: /(twitter\.com|x\.com)/i },
  { platform: 'facebook', match: /(facebook\.com|fb\.com)/i },
  { platform: 'instagram', match: /instagram\.com/i },
  { platform: 'youtube', match: /(youtube\.com|youtu\.be)/i },
  { platform: 'tiktok', match: /tiktok\.com/i },
  { platform: 'github', match: /github\.com/i },
];

const DOC_EXTENSIONS = ['pdf', 'docx', 'doc', 'xlsx', 'pptx', 'csv'];

const DOC_TYPE_HINTS = [
  { type: 'brochure', match: /brochure/i },
  { type: 'catalog', match: /catalog|catalogue/i },
  { type: 'whitepaper', match: /white[\s-]?paper/i },
  { type: 'case_study', match: /case[\s-]?study/i },
  { type: 'datasheet', match: /data[\s-]?sheet|spec[\s-]?sheet/i },
  { type: 'pricing', match: /pricing|price[\s-]?list|rate[\s-]?card/i },
  { type: 'terms', match: /terms|policy|agreement/i },
  { type: 'annual_report', match: /annual[\s-]?report/i },
];

// Pull every (label, url) link plus bare urls out of a page's markdown.
const collectLinks = (pages) => {
  const links = [];
  for (const page of pages) {
    const sourceUrl = page.metadata?.url || '';
    const md = page.markdown || '';
    let m;
    linkRegex.lastIndex = 0;
    while ((m = linkRegex.exec(md)) !== null) {
      links.push({ label: (m[1] || '').trim(), url: m[2], sourceUrl });
    }
    bareUrlRegex.lastIndex = 0;
    while ((m = bareUrlRegex.exec(md)) !== null) {
      links.push({ label: '', url: m[0], sourceUrl });
    }
  }
  return links;
};

const extractSocials = (pages) => {
  const links = collectLinks(pages);
  const seen = new Set();
  const socials = [];
  for (const { url, sourceUrl } of links) {
    const found = SOCIAL_PLATFORMS.find((p) => p.match.test(url));
    if (!found) continue;
    const clean = url.replace(/[).,]+$/, '');
    const key = `${found.platform}:${clean}`;
    if (seen.has(key)) continue;
    seen.add(key);
    socials.push({ platform: found.platform, url: clean, sourceUrl });
  }
  return socials;
};

const extractDocuments = (pages) => {
  const links = collectLinks(pages);
  const seen = new Set();
  const docs = [];
  for (const { label, url, sourceUrl } of links) {
    const clean = url.replace(/[).,]+$/, '');
    const ext = (clean.split('.').pop() || '').toLowerCase();
    if (!DOC_EXTENSIONS.includes(ext)) continue;
    if (seen.has(clean)) continue;
    seen.add(clean);
    const haystack = `${label} ${clean}`;
    const typeHint = DOC_TYPE_HINTS.find((h) => h.match.test(haystack));
    docs.push({
      title: label || clean.split('/').pop(),
      type: typeHint ? typeHint.type : 'other',
      fileUrl: clean,
      fileType: ext === 'pdf' ? 'pdf' : ext === 'docx' || ext === 'doc' ? 'docx' : 'other',
      sourceUrl,
    });
  }
  return docs;
};

// Condensed, source-tagged corpus for the LLM extraction pass (kept under a
// token budget by truncating each page and capping total length).
const buildCorpus = (pages, { perPage = 4000, total = 40000 } = {}) => {
  let corpus = '';
  for (const page of pages) {
    const url = page.metadata?.url || '';
    const md = (page.markdown || '').slice(0, perPage);
    if (!md.trim()) continue;
    const block = `\n----- SOURCE: ${url} -----\n${md}\n`;
    if (corpus.length + block.length > total) break;
    corpus += block;
  }
  return corpus.trim();
};

const extractAppLinks = (pages) => {
  const links = collectLinks(pages);
  const out = {};
  for (const { url, sourceUrl } of links) {
    const clean = url.replace(/[).,]+$/, '');
    if (!out.ios && /apps\.apple\.com/i.test(clean)) out.ios = clean;
    if (!out.android && /play\.google\.com/i.test(clean)) out.android = clean;
    if (out.ios && out.android) {
      out.sourceUrl = sourceUrl;
      break;
    }
    if ((out.ios || out.android) && !out.sourceUrl) out.sourceUrl = sourceUrl;
  }
  return out.ios || out.android ? out : null;
};

module.exports = { extractSocials, extractDocuments, extractAppLinks, buildCorpus };
