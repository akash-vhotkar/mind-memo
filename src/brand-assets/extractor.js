const imageRegex = /!\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)/g;
const videoRegex = /https?:\/\/(?:[^\s)]+\.(?:mp4|webm|mov)|(?:www\.)?(?:youtube\.com|youtu\.be|vimeo\.com)\/[^\s)]+)/gi;

// Logo, OG image, key images and videos — found deterministically from the
// crawled markdown and page metadata (no LLM).
const extractBrandAssets = (pages = []) => {
  const images = new Set();
  const videos = new Set();
  let logo = null;
  let ogImage = null;

  for (const page of pages) {
    const md = page.markdown || '';
    const meta = page.metadata || {};
    if (!ogImage) ogImage = meta.ogImage || meta['og:image'] || meta.image || null;

    let m;
    imageRegex.lastIndex = 0;
    while ((m = imageRegex.exec(md)) !== null) {
      const url = m[2];
      images.add(url);
      if (!logo && /logo/i.test(`${m[1] || ''} ${url}`)) logo = url;
    }
    videoRegex.lastIndex = 0;
    while ((m = videoRegex.exec(md)) !== null) videos.add(m[0]);
  }

  return {
    logo: logo || ogImage || null,
    ogImage: ogImage || null,
    images: [...images].slice(0, 50),
    videos: [...videos].slice(0, 20),
  };
};

module.exports = { extractBrandAssets };
