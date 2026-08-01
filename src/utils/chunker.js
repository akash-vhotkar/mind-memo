const crypto = require('crypto');

const sha256 = (str) => crypto.createHash('sha256').update(str).digest('hex');

// ~500-600 tokens per chunk with a small overlap so context isn't cut mid-thought.
const MAX_CHARS = 2400;
const OVERLAP = 200;

const headingRegex = /^(#{1,6})\s+(.+)$/;

const splitBySize = (text, maxChars, overlap) => {
  if (text.length <= maxChars) return [text];
  const pieces = [];
  let start = 0;
  while (start < text.length) {
    const end = Math.min(start + maxChars, text.length);
    pieces.push(text.slice(start, end));
    if (end === text.length) break;
    start = end - overlap;
  }
  return pieces;
};

// Group markdown into sections by heading, then size-bound each section.
// chunkId is prefixed with a per-source key so all of a page's chunks can be
// listed and deleted together on re-sync (stale removal).
const chunkMarkdown = (markdown = '', { tenantId, sourceUrl, pageTitle = '' }) => {
  const sourceKey = sha256(`${tenantId}:${sourceUrl}`).slice(0, 16);
  const lines = markdown.split('\n');

  const sections = [];
  let current = { headingPath: pageTitle, lines: [] };
  for (const line of lines) {
    const m = line.match(headingRegex);
    if (m) {
      if (current.lines.join('\n').trim()) sections.push(current);
      current = { headingPath: m[2].trim(), lines: [line] };
    } else {
      current.lines.push(line);
    }
  }
  if (current.lines.join('\n').trim()) sections.push(current);

  const chunks = [];
  for (const section of sections) {
    const text = section.lines.join('\n').trim();
    if (!text) continue;
    for (const piece of splitBySize(text, MAX_CHARS, OVERLAP)) {
      chunks.push({
        chunkId: `${sourceKey}#${chunks.length}`,
        tenantId,
        sourceUrl,
        pageTitle,
        headingPath: section.headingPath,
        text: piece,
      });
    }
  }

  return { sourceKey, chunks };
};

module.exports = { chunkMarkdown, sha256 };
