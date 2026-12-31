import { escapeHtml } from './utils.js';

export const DEFAULT_WORKSHEET = {
  eyebrow: 'FREE RESOURCE',
  heading: 'Turn Your Startup Idea Into an MVP Plan',
  description:
    'Stop guessing what to build. Use this practical five-stage worksheet to validate your idea, prioritise features, choose your development approach and plan your first launch.',
  resourceTitle: 'Startup MVP Planning Worksheet',
  resourceMeta: 'Printable PDF · Free download',
  buttonLabel: 'Download Free Worksheet',
  href: '/downloads/startup-mvp-planning-worksheet.pdf',
  filename: 'startup-mvp-planning-worksheet.pdf',
  note: 'No sign-up required.',
  worksheetName: 'startup_mvp_planning_worksheet',
};

const PDF_ICON = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>`;
const DOWNLOAD_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;

/**
 * Renders the reusable Startup MVP Planning Worksheet download CTA.
 * Accepts optional overrides for copy, URL, or blogSlug.
 */
export function renderWorksheetCTA(options = {}) {
  const cfg = { ...DEFAULT_WORKSHEET, ...options };
  const blogSlug = options.blogSlug || '';

  return `
    <aside class="ws-cta" aria-label="${escapeHtml(cfg.resourceTitle)}">
      <div class="ws-cta-top">
        <span class="ws-cta-eyebrow">${escapeHtml(cfg.eyebrow)}</span>
        <h3 class="ws-cta-heading">${escapeHtml(cfg.heading)}</h3>
        <p class="ws-cta-desc">${escapeHtml(cfg.description)}</p>
      </div>
      <div class="ws-cta-resource">
        <div class="ws-cta-file">
          <span class="ws-cta-icon">${PDF_ICON}</span>
          <div>
            <div class="ws-cta-file-title">${escapeHtml(cfg.resourceTitle)}</div>
            <div class="ws-cta-file-meta">${escapeHtml(cfg.resourceMeta)}</div>
          </div>
        </div>
        <div class="ws-cta-actions">
          <a
            class="ws-cta-btn"
            href="${escapeHtml(cfg.href)}"
            download="${escapeHtml(cfg.filename)}"
            data-worksheet-download="${escapeHtml(cfg.worksheetName)}"
            data-blog-slug="${escapeHtml(blogSlug)}"
          >
            ${DOWNLOAD_ICON}
            <span>${escapeHtml(cfg.buttonLabel)}</span>
          </a>
          <span class="ws-cta-note">${escapeHtml(cfg.note)}</span>
        </div>
      </div>
    </aside>
  `;
}

/**
 * Attaches a lightweight DOM event hook on worksheet download links
 * so analytics (if configured later) can listen without coupling to a provider.
 */
export function bindWorksheetDownloadEvents(container = document) {
  container.querySelectorAll('[data-worksheet-download]').forEach((link) => {
    if (link.dataset.wsBound === '1') return;
    link.dataset.wsBound = '1';
    link.addEventListener('click', () => {
      const detail = {
        worksheet_name: link.dataset.worksheetDownload,
        blog_slug: link.dataset.blogSlug || '',
      };
      window.dispatchEvent(new CustomEvent('worksheet:download', { detail }));
    });
  });
}
