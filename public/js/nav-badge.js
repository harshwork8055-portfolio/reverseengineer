import { readStorage, writeStorage, loadConfig } from './utils.js';

export async function initNavBadge() {
  const link = document.querySelector('.nav a[data-nav="newsletter"]');
  if (!link) return;
  try {
    const cfg = await loadConfig();
    const latestId = cfg.newsletter?.issues?.[0]?.id;
    if (!latestId) return;

    if (window.location.pathname.startsWith('/newsletter')) {
      writeStorage('newsletter-seen', latestId);
      link.classList.remove('has-news');
      return;
    }

    if (readStorage('newsletter-seen') !== latestId) {
      link.classList.add('has-news');
    }
  } catch {
    // Ignore
  }
}
