const cssLinkRegex = /<link[^>]+rel=["']stylesheet["'][^>]*href=["']([^"']+)["']/gi;
const scriptRegex = /<script[^>]+src=["']([^"']+)["']/gi;
const imageRegex = /<img[^>]+src=["']([^"']+)["']/gi;
const colorRegex = /#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b|rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)|rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*[\d.]+\s*\)/gi;
const fontFamilyRegex = /font-family\s*:\s*([^;}"']+)/gi;

function extractAll(html, pageUrl) {
  const cssAssets = [];
  const imageAssets = [];
  const scriptAssets = [];
  const colors = new Set();
  const fonts = new Set();

  let match;

  cssLinkRegex.lastIndex = 0;
  while ((match = cssLinkRegex.exec(html)) !== null) {
    cssAssets.push(resolveUrl(match[1], pageUrl));
  }

  scriptRegex.lastIndex = 0;
  while ((match = scriptRegex.exec(html)) !== null) {
    scriptAssets.push(resolveUrl(match[1], pageUrl));
  }

  imageRegex.lastIndex = 0;
  while ((match = imageRegex.exec(html)) !== null) {
    imageAssets.push(resolveUrl(match[1], pageUrl));
  }

  colorRegex.lastIndex = 0;
  while ((match = colorRegex.exec(html)) !== null) {
    colors.add(match[0].toLowerCase());
  }

  fontFamilyRegex.lastIndex = 0;
  while ((match = fontFamilyRegex.exec(html)) !== null) {
    match[1].split(',').forEach((f) => {
      const clean = f.trim().replace(/['"]/g, '');
      if (clean) fonts.add(clean);
    });
  }

  return {
    cssAssets,
    imageAssets,
    scriptAssets,
    colors: [...colors],
    fonts: [...fonts],
  };
}

function resolveUrl(href, pageUrl) {
  if (/^https?:\/\//.test(href)) return href;
  try {
    return new URL(href, pageUrl).href;
  } catch {
    return href;
  }
}

module.exports = { extractAll };
