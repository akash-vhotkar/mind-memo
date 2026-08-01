const youtube = require('./youtube/service');
const github = require('./github/service');
const reddit = require('./reddit/service');
const twitter = require('./twitter/service');
const facebook = require('./facebook/service');
const instagram = require('./instagram/service');
const linkedin = require('./linkedin/service');
const tiktok = require('./tiktok/service');
const apify = require('./apify/service');

const PLATFORM_CONNECTORS = [youtube, github, reddit, twitter, facebook, instagram, linkedin, tiktok];

const anyEnabled = () => PLATFORM_CONNECTORS.some((c) => c.enabled) || apify.enabled;

// For each detected social profile, run the matching enabled connector, falling
// back to the unified Apify connector when one is configured.
const collect = async (socialProfiles = []) => {
  const byPlatform = new Map(PLATFORM_CONNECTORS.map((c) => [c.platform, c]));
  const out = [];
  for (const profile of socialProfiles) {
    const dedicated = byPlatform.get(profile.platform);
    const runner = dedicated && dedicated.enabled ? dedicated : apify.enabled ? apify : null;
    if (!runner) continue;
    try {
      const result = await runner.fetch(profile);
      if (result) out.push(result);
    } catch (err) {
      console.error(`Social connector (${profile.platform}) failed:`, err.message);
    }
  }
  return out;
};

module.exports = { collect, anyEnabled };
