import { loadConfig, escapeHtml } from './utils.js';
import { playChime } from './audio.js';
import { renderWorksheetCTA, bindWorksheetDownloadEvents } from './worksheet-cta.js';

const ABOUT_ICONS = {
  background: `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="6.5" r="3"/><path d="M4 16.5c1.2-3 3.5-4.5 6-4.5s4.8 1.5 6 4.5"/></svg>`,
  'current-focus': `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="10" r="7"/><circle cx="10" cy="10" r="3"/><path d="M10 1v2M10 17v2M1 10h2M17 10h2"/></svg>`,
  skills: `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2l7 4-7 4-7-4 7-4z"/><path d="M3 10l7 4 7-4"/><path d="M3 14l7 4 7-4"/></svg>`,
  interests: `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2.5l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2 2-4.5z"/></svg>`,
  certifications: `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="7.5" r="4.5"/><path d="M7.5 11.5L6.5 18l3.5-2 3.5 2-1-6.5"/></svg>`
};

const SKILL_META = {
  Product: { color: '#0a84ff', icon: ABOUT_ICONS['current-focus'] },
  'AI & Automation': { color: '#af52de', icon: ABOUT_ICONS.interests },
  Growth: { color: '#30d158', icon: `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14l5-5 3.5 3.5L17 7"/><path d="M13 7h4v4"/></svg>` },
  Tools: { color: '#ff9500', icon: ABOUT_ICONS.skills }
};

export async function initAbout() {
  const root = document.querySelector('[data-about-root]');
  if (!root) return;
  const cfg = await loadConfig();
  const sidebar = root.querySelector('.notes-sidebar');
  const body = root.querySelector('.notes-body');

  sidebar.innerHTML = `
    <div class="notes-profile">
      <img src="/assets/profile-pixel.jpg" alt="Harsh Raj" />
      <div style="min-width:0">
        <div class="notes-profile-name">Harsh Raj</div>
        <div class="notes-profile-sub">IIIT Guwahati · PM</div>
      </div>
    </div>
    ${cfg.about
      .map(
        (s, i) => `<button class="notes-tab ${i === 0 ? 'active' : ''}" data-sec="${escapeHtml(s.id)}">
          <span class="notes-tab-icon">${ABOUT_ICONS[s.id] || ABOUT_ICONS.background}</span>
          <span>${escapeHtml(s.title)}</span>
        </button>`
      )
      .join('')}
  `;

  const renderSectionHeader = (s, subtitle = '') => `
    <div class="about-sec-head">
      <span class="about-sec-icon">${ABOUT_ICONS[s.id] || ABOUT_ICONS.background}</span>
      <div>
        <h2>${escapeHtml(s.title)}</h2>
        ${subtitle ? `<p class="about-sec-sub">${escapeHtml(subtitle)}</p>` : ''}
      </div>
    </div>
  `;

  body.innerHTML = cfg.about
    .map((s) => {
      if (s.id === 'background') {
        const logos = [
          { src: '/assets/logos/guvi.png', name: 'HCL GUVI' },
          { src: '/assets/logos/yourlio.png', name: 'YourLio AI' },
          { src: '/assets/logos/gosats.png', name: 'GoSats' },
          { src: '/assets/logos/springmoney.png', name: 'Spring Money' },
          { src: '/assets/logos/projectset.png', name: 'ProjectSet', light: true }
        ];
        return `<section class="notes-section" id="${escapeHtml(s.id)}">
          ${renderSectionHeader(s, 'Engineering roots, product craft, and hands-on execution')}
          <div class="about-stat-grid">
            <div class="about-stat-card">
              <span class="label">Education</span>
              <div class="about-stat-val">IIIT Guwahati</div>
              <div class="about-stat-sub">Engineering background</div>
            </div>
            <div class="about-stat-card">
              <span class="label">Domains</span>
              <div class="about-stat-val">Fintech · EdTech · AI SaaS</div>
              <div class="about-stat-sub">0→1 launches &amp; scaling</div>
            </div>
            <div class="about-stat-card">
              <span class="label">Location</span>
              <div class="about-stat-val">Gaya, Bihar, India</div>
              <div class="about-stat-sub">Working globally</div>
            </div>
            <div class="about-stat-card">
              <span class="label">Teams &amp; Products</span>
              <div class="about-logo-row">
                ${logos
                  .map(
                    (l) => `<img class="about-mini-logo${l.light ? ' is-light' : ''}" src="${l.src}" alt="${escapeHtml(l.name)}" title="${escapeHtml(l.name)}" />`
                  )
                  .join('')}
              </div>
            </div>
          </div>
          <p class="about-lead-copy">${escapeHtml(s.body)}</p>
        </section>`;
      }

      if (s.id === 'current-focus') {
        const pillars = [
          {
            title: 'AI-Native Product Development',
            desc: 'Identifying high-leverage AI opportunities and shipping LLM-powered workflows.',
            accent: '#af52de'
          },
          {
            title: 'Product Strategy & 0→1',
            desc: 'Helping founders turn business ideas into validated, measurable products.',
            accent: '#0a84ff'
          },
          {
            title: 'Growth & Automation Systems',
            desc: 'Designing activation, retention, and workflow systems that multiply team output.',
            accent: '#30d158'
          }
        ];
        return `<section class="notes-section" id="${escapeHtml(s.id)}">
          ${renderSectionHeader(s, 'Where I spend my energy right now')}
          <div class="about-focus-grid">
            ${pillars
              .map(
                (p, idx) => `<div class="about-focus-card">
                  <span class="about-focus-num" style="color:${p.accent}">0${idx + 1}</span>
                  <div class="about-focus-title">${escapeHtml(p.title)}</div>
                  <div class="about-focus-desc">${escapeHtml(p.desc)}</div>
                </div>`
              )
              .join('')}
          </div>
        </section>`;
      }

      if (s.groups) {
        return `<section class="notes-section" id="${escapeHtml(s.id)}">
          ${renderSectionHeader(s, 'Capabilities across strategy, AI, growth, and execution')}
          <div class="about-skills-grid">
            ${s.groups
              .map((g) => {
                const meta = SKILL_META[g.name] || { color: '#0a84ff', icon: ABOUT_ICONS.skills };
                return `<div class="about-skill-card">
                  <div class="about-skill-head">
                    <span class="about-skill-icon" style="color:${meta.color};background:${meta.color}1a">${meta.icon}</span>
                    <span class="about-skill-name">${escapeHtml(g.name)}</span>
                  </div>
                  <div class="about-pill-wrap">
                    ${g.items.map((item) => `<span class="pb-selfie-pill" style="font-size:12px">${escapeHtml(item)}</span>`).join('')}
                  </div>
                </div>`;
              })
              .join('')}
          </div>
        </section>`;
      }

      if (s.certificates) {
        return `<section class="notes-section" id="${escapeHtml(s.id)}">
          ${renderSectionHeader(s, 'Verified credentials and product fellowships')}
          <div class="about-cert-grid">
            ${s.certificates
              .map(
                (c) => `<div class="about-cert-card">
                  <div>
                    <div class="about-cert-top">
                      <span class="about-cert-badge">${ABOUT_ICONS.certifications}</span>
                      <span class="label">${escapeHtml(c.issuer)} · ${escapeHtml(c.date)}</span>
                    </div>
                    <div class="about-cert-title">${escapeHtml(c.title)}</div>
                    <div class="small" style="font-size:13px;margin-top:4px">${escapeHtml(c.details)}</div>
                  </div>
                  ${c.url ? `<a class="pb-selfie-pill" href="${escapeHtml(c.url)}" target="_blank" rel="noopener" style="align-self:flex-start;font-size:12px;color:var(--sys-blue)">View Certificate ↗</a>` : ''}
                </div>`
              )
              .join('')}
          </div>
        </section>`;
      }

      if (s.items) {
        return `<section class="notes-section" id="${escapeHtml(s.id)}">
          ${renderSectionHeader(s, 'Topics I love exploring outside daily roadmaps')}
          <div class="about-pill-wrap" style="margin-top:12px">
            ${s.items.map((item) => `<span class="pb-selfie-pill">${escapeHtml(item)}</span>`).join('')}
          </div>
        </section>`;
      }

      return `<section class="notes-section" id="${escapeHtml(s.id)}">
        ${renderSectionHeader(s)}
        <p class="about-lead-copy">${escapeHtml(s.body)}</p>
      </section>`;
    })
    .join('');

  sidebar.querySelectorAll('.notes-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      sidebar.querySelectorAll('.notes-tab').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.sec)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

function formatArticleDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

export async function initWriting() {
  const root = document.querySelector('[data-writing-root]');
  if (!root) return;
  const cfg = await loadConfig();
  const bentoEl = root.querySelector('.writing-bento');
  const introEl = root.querySelector('.writing-intro-tile');
  const chipsEl = root.querySelector('.chip-row');
  const allItems = cfg.writing || [];

  const counts = allItems.reduce((acc, w) => {
    acc[w.topic] = (acc[w.topic] || 0) + 1;
    return acc;
  }, {});
  const topics = ['All', ...Object.keys(counts)];
  let active = 'All';

  const calendarIcon = `<svg class="writing-date-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="12" height="11" rx="2"/><path d="M5 1.5v2.5M11 1.5v2.5M2 6.5h12"/></svg>`;

  const renderFeatured = (w) => {
    const formattedDate = formatArticleDate(w.date);
    return `<a class="writing-featured-tile" id="${escapeHtml(w.slug)}" href="/writing/${escapeHtml(w.slug)}/">
      <img class="writing-featured-img" src="${escapeHtml(w.coverImage)}" alt="${escapeHtml(w.title)}" />
      <span class="writing-featured-scrim" aria-hidden="true"></span>
      <div class="writing-featured-glass">
        <div>
          <span class="writing-featured-eyebrow">Most Recent · ${escapeHtml(w.topic)}</span>
          <h2 class="writing-featured-title">${escapeHtml(w.title)}</h2>
          <p class="writing-featured-summary">${escapeHtml(w.summary)}</p>
          <div class="writing-featured-meta-row">
            ${formattedDate ? `<span class="writing-date-badge writing-date-badge--glass">${calendarIcon}<span>${escapeHtml(formattedDate)}</span></span>` : ''}
            ${w.readTime ? `<span class="writing-featured-readtime">${escapeHtml(w.readTime)}</span>` : ''}
          </div>
        </div>
        <span class="writing-featured-arrow" aria-hidden="true">↗</span>
      </div>
    </a>`;
  };

  const renderVisualCard = (w) => {
    const formattedDate = formatArticleDate(w.date);
    const eyebrow = [w.topic, w.readTime ? w.readTime.replace(/\s*read$/i, '').toUpperCase() : ''].filter(Boolean).join(' · ');
    return `<a class="writing-card" id="${escapeHtml(w.slug)}" href="/writing/${escapeHtml(w.slug)}/">
      <div class="writing-card-media">
        <img src="${escapeHtml(w.coverImage)}" alt="${escapeHtml(w.title)}" loading="lazy" />
      </div>
      <div class="writing-card-body">
        <span class="writing-card-meta">${escapeHtml(eyebrow)}</span>
        <h2 class="writing-card-title">${escapeHtml(w.title)}</h2>
      </div>
      <div class="writing-card-footer">
        <span class="writing-date-badge">${calendarIcon}<span>${escapeHtml(formattedDate || 'Published')}</span></span>
        <span style="color:var(--sys-blue);font-weight:600">Read →</span>
      </div>
    </a>`;
  };

  const renderQuoteCard = (w) => `<a class="writing-quote-card" id="${escapeHtml(w.slug)}" href="/writing/${escapeHtml(w.slug)}/">
    <div>
      <span class="writing-card-meta">Upcoming · ${escapeHtml(w.topic)}</span>
      <h2 class="writing-quote-title">“${escapeHtml(w.title)}”</h2>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center">
      <span class="writing-quote-status"><span class="writing-quote-dot" aria-hidden="true"></span>In editorial queue</span>
      <span class="label">Outline →</span>
    </div>
  </a>`;

  const render = () => {
    chipsEl.innerHTML = topics
      .map((t) => {
        const count = t === 'All' ? allItems.length : counts[t];
        return `<button class="filter-chip" data-topic="${escapeHtml(t)}" aria-pressed="${t === active}">${escapeHtml(t)} <span class="chip-count">${count}</span></button>`;
      })
      .join('');

    const items = active === 'All' ? allItems : allItems.filter((w) => w.topic === active);
    const featured = items.find((w) => w.status === 'Published' && w.coverImage);
    const rest = featured ? items.filter((w) => w.slug !== featured.slug) : items;

    const cardsHtml = [
      featured ? renderFeatured(featured) : '',
      ...rest.map((w) => (w.coverImage ? renderVisualCard(w) : renderQuoteCard(w)))
    ].join('');

    while (introEl.nextSibling) {
      bentoEl.removeChild(introEl.nextSibling);
    }
    introEl.insertAdjacentHTML('afterend', cardsHtml);

    chipsEl.querySelectorAll('.filter-chip').forEach((b) => {
      b.addEventListener('click', () => {
        active = b.dataset.topic;
        render();
      });
    });
  };
  render();
}

export async function initArticle() {
  const root = document.querySelector('[data-article-root]');
  if (!root) return;
  const cfg = await loadConfig();
  const pathParts = window.location.pathname.split('/').filter(Boolean);
  const slug = new URLSearchParams(window.location.search).get('slug') || (pathParts[0] === 'writing' && pathParts[1] !== 'article.html' ? pathParts[1] : '');
  const article = cfg.writing.find((w) => w.slug === slug) || cfg.writing[0];
  if (!article) return;

  document.title = `${article.title} · ${cfg.person.name}`;

  const heroEl = root.querySelector('.art-hero');
  heroEl.innerHTML = `
    <div class="art-hero-card">
      <div>
        <span class="label">${escapeHtml(article.topic)} · ${escapeHtml(article.status || 'Published')}</span>
        <h1 class="art-hero-title">${escapeHtml(article.title)}</h1>
        <p class="art-hero-lead">${escapeHtml(article.summary)}</p>
      </div>
      <div class="art-author">
        <img class="art-author-badge" src="/assets/profile.jpg" alt="${escapeHtml(cfg.person.name)}" style="object-fit:cover;object-position:center 15%" />
        <div>
          <div style="font-size:14px;font-weight:600">${escapeHtml(cfg.person.name)}</div>
          <div class="label">${escapeHtml(article.date || 'Pending')} ${article.readTime ? `· ${escapeHtml(article.readTime)}` : ''}</div>
        </div>
      </div>
    </div>
    <div class="art-cover" style="${article.coverBg ? `background:${article.coverBg}` : ''}">
      ${
        article.coverImage
          ? `<img src="${escapeHtml(article.coverImage)}" alt="${escapeHtml(article.title)}" style="width:100%;height:100%;object-fit:cover"/>`
          : `<div style="padding:32px;text-align:center;color:#1b1614">
               <div style="font-size:56px;margin-bottom:8px">🧭</div>
               <div style="font-weight:700;font-size:18px;max-width:280px">${escapeHtml(article.topic)}</div>
             </div>`
      }
    </div>
  `;

  const blocks = article.content || [
    { type: 'p', text: article.summary },
  ];
  const headings = blocks.filter((b) => b.type === 'h2');

  const asideEl = root.querySelector('.art-aside');
  asideEl.innerHTML = `
    ${
      headings.length
        ? `<div class="art-toc">
             <span class="label">In this article</span>
             ${headings.map((h, i) => `<a href="#sec-${i}">${escapeHtml(h.text)}</a>`).join('')}
           </div>`
        : ''
    }
    <button class="art-copy-btn" data-copy-art>Copy article link</button>
  `;
  asideEl.querySelector('[data-copy-art]')?.addEventListener('click', async (e) => {
    await navigator.clipboard?.writeText(window.location.href);
    e.target.textContent = 'Copied ✓';
    setTimeout(() => (e.target.textContent = 'Copy article link'), 1800);
  });

  let hIdx = 0;
  const renderInline = (txt) =>
    escapeHtml(txt)
      .replace(/\[([^\]]+)\]\(((?:\/|https?:\/\/|mailto:)[^)\s]+)\)/g, '<a href="$2">$1</a>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>');

  const proseEl = root.querySelector('.art-prose');
  proseEl.innerHTML = blocks
    .map((b) => {
      if (b.type === 'h2') return `<h2 id="sec-${hIdx++}">${renderInline(b.text)}</h2>`;
      if (b.type === 'h3') return `<h3>${renderInline(b.text)}</h3>`;
      if (b.type === 'hr') return `<hr />`;
      if (b.type === 'ul') return `<ul>${(b.items || []).map((it) => `<li>${renderInline(it)}</li>`).join('')}</ul>`;
      if (b.type === 'ol') return `<ol>${(b.items || []).map((it) => `<li>${renderInline(it)}</li>`).join('')}</ol>`;
      if (b.type === 'checklist') {
        return `<ul class="art-checklist">${(b.items || []).map((it) => `<li><span class="art-check-box" aria-hidden="true"></span><span>${renderInline(it)}</span></li>`).join('')}</ul>`;
      }
      if (b.type === 'table') {
        return `<div class="art-table-wrap"><table class="art-table">
          <thead><tr>${(b.headers || []).map((h) => `<th>${renderInline(h)}</th>`).join('')}</tr></thead>
          <tbody>${(b.rows || []).map((r) => `<tr>${r.map((c) => `<td>${renderInline(c)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table></div>`;
      }
      if (b.type === 'quote') return `<blockquote>${renderInline(b.text)}</blockquote>`;
      if (b.type === 'image') {
        return `<figure class="art-media-frame">
          <div class="art-media-inner" style="padding:0;overflow:hidden">
            <img src="${escapeHtml(b.src)}" alt="${escapeHtml(b.alt || '')}" loading="lazy" decoding="async" />
          </div>
          ${b.caption ? `<figcaption class="art-media-caption">${escapeHtml(b.caption)}</figcaption>` : ''}
        </figure>`;
      }
      if (b.type === 'worksheet_cta') {
        return renderWorksheetCTA({ ...(b.props || {}), blogSlug: article.slug });
      }
      if (b.type === 'callout') {
        return `<div class="art-media-frame"><div class="art-media-inner">
          <div class="label" style="margin-bottom:6px">${escapeHtml(b.label || 'Key Takeaway')}</div>
          <div style="font-size:15px;color:var(--text)">${renderInline(b.text)}</div>
        </div></div>`;
      }
      return `<p>${renderInline(b.text)}</p>`;
    })
    .join('');

  bindWorksheetDownloadEvents(proseEl);

  const others = cfg.writing.filter((w) => w.slug !== article.slug).slice(0, 3);
  root.querySelector('.art-keep-reading').innerHTML = `
    <span class="label">Keep Reading</span>
    <div class="art-keep-grid">
      ${others
        .map(
          (w) => `<a class="archive-card" href="/writing/${escapeHtml(w.slug)}/">
            <div>
              <span class="label">${escapeHtml(w.topic)}</span>
              <h3 style="margin:8px 0 6px;font-size:17px">${escapeHtml(w.title)}</h3>
            </div>
            <span class="label" style="color:var(--sys-blue)">${escapeHtml(w.status || 'Read')} →</span>
          </a>`
        )
        .join('')}
    </div>
  `;
}

export async function initProjects() {
  const root = document.querySelector('[data-projects-root]');
  if (!root) return;
  const cfg = await loadConfig();
  const chipsEl = root.querySelector('.pj-chips');
  const bentoEl = root.querySelector('.pj-bento');
  const workEl = root.querySelector('.pj-work-grid');

  const coreSlugs = new Set([
    'hackathon-platform',
    'gold-sip',
    'gosats-shopping-ai',
    'helioai',
    'ai-resume-builder',
    'loan-assist',
    'orderly',
    'projectset'
  ]);

  const cardTheme = {
    'hackathon-platform': { cls: 'pj-card--wide pj-card--emerald', icon: 'HG', logo: '/assets/logos/guvi.png', cta: 'Watch Demo' },
    'gold-sip': { cls: 'pj-card--gold', icon: 'Au', logo: '/assets/logos/gosats.png', cta: 'Press' },
    'gosats-shopping-ai': { cls: 'pj-card--gold', icon: 'GS', logo: '/assets/logos/gosats.png', cta: 'LinkedIn' },
    helioai: { cls: 'pj-card--indigo', icon: 'YL', logo: '/assets/logos/yourlio.png', cta: 'Explore' },
    'ai-resume-builder': { cls: 'pj-card--violet', icon: 'AI', logo: '/assets/logos/guvi.png', cta: 'Visit' },
    'loan-assist': { cls: 'pj-card--slate', icon: 'SM', logo: '/assets/logos/springmoney.png', cta: 'Certificate' },
    orderly: { cls: 'pj-card--charcoal', icon: 'OR', cta: 'Overview' },
    projectset: { cls: 'pj-card--indigo', icon: 'PS', logo: '/assets/logos/projectset.png', logoLight: true, cta: 'Visit' }
  };

  const caseLogos = {
    'gosats-onboarding': '/assets/logos/gosats.png',
    'cleartrip-prd': '/assets/logos/cleartrip.png',
    'flipkart-rca': '/assets/logos/flipkart.png',
    'flipkart-grid-api-security': '/assets/logos/flipkart.png',
    'myfitnesspal-improvement': '/assets/logos/myfitnesspal.png',
    'healthifyme-engagement': '/assets/logos/healthifyme.png',
    'phonepe-growth-case-study': '/assets/logos/phonepe.png'
  };

  const getFormatTag = (c) => {
    const label = `${c.links?.[0]?.label || ''} ${c.role || ''}`.toLowerCase();
    if (label.includes('prd')) return 'PRD';
    if (label.includes('rca')) return 'RCA';
    if (label.includes('deck')) return 'Deck';
    if (label.includes('design')) return 'UX';
    if (label.includes('capstone')) return 'Capstone';
    return 'Case Study';
  };

  const pastelPalette = [
    '#c9f6e4', '#ffd6e4', '#dbeafe', '#fef3c7', '#ede9fe',
    '#fce7f3', '#dcfce7', '#e0e7ff', '#ffedd5', '#f3e8ff'
  ];

  const getInitials = (title) =>
    title
      .replace(/[^A-Za-z0-9\s]/g, '')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('') || 'PM';

  const matchesCategory = (p, cat) => {
    if (cat === 'All') return true;
    const t = `${p.topic} ${p.company} ${p.role}`.toLowerCase();
    if (cat === 'Fintech') return t.includes('fintech') || t.includes('gosats') || t.includes('phonepe') || t.includes('fintai') || t.includes('lending');
    if (cat === 'EdTech') return t.includes('edtech') || t.includes('guvi');
    if (cat === 'AI & SaaS') return t.includes('ai') || t.includes('saas') || t.includes('shopify');
    if (cat === 'Case Studies') return !coreSlugs.has(p.slug);
    return true;
  };

  const categories = ['All', 'Fintech', 'EdTech', 'AI & SaaS', 'Case Studies'];
  let active = 'All';

  const renderProjectCard = (p, idx) => {
    const theme = cardTheme[p.slug] || {
      cls: ['pj-card--indigo', 'pj-card--emerald', 'pj-card--violet', 'pj-card--slate', 'pj-card--gold'][idx % 5],
      icon: getInitials(p.title),
      cta: 'Open'
    };
    const primaryUrl = p.links?.[0]?.url || p.press?.[0]?.url || '';
    const extraLinks = [
      ...(p.links || []).map((l) => ({ label: l.label, url: l.url })),
      ...(p.press || []).map((m) => ({ label: m.outlet, url: m.url }))
    ];

    return `<article class="pj-card ${theme.cls}" id="${escapeHtml(p.slug)}">
      <div class="pj-card-top">
        <span class="pj-eyebrow">${escapeHtml(p.company)} · ${escapeHtml(p.topic)}</span>
        <h2 class="pj-card-heading">${escapeHtml(p.title)}</h2>
        <p class="pj-card-desc">${escapeHtml(p.summary)}</p>
        ${
          p.outcomes?.length
            ? `<div class="pj-outcomes">
                 ${p.outcomes.map((o) => `<span class="pj-pill">${escapeHtml(o)}</span>`).join('')}
               </div>`
            : ''
        }
        ${
          p.previewImage
            ? `<div class="pj-preview-frame">
                 <img src="${escapeHtml(p.previewImage)}" alt="${escapeHtml(p.title)}" loading="lazy" />
               </div>`
            : ''
        }
        ${
          extraLinks.length > 1 || p.embedUrl
            ? `<div class="pj-action-links">
                 ${extraLinks.map((l) => `<a class="pj-ext-link" href="${escapeHtml(l.url)}" target="_blank" rel="noopener">${escapeHtml(l.label)} ↗</a>`).join('')}
                 ${p.embedUrl ? `<button type="button" class="pj-ext-link" data-embed-url="${escapeHtml(p.embedUrl)}" data-embed-title="${escapeHtml(p.title)}">Preview Post</button>` : ''}
               </div>`
            : ''
        }
      </div>
      <div class="pj-strip">
        <div class="pj-strip-left">
          <span class="pj-app-icon${theme.logoLight ? ' pj-icon--light' : ''}">
            ${
              theme.logo
                ? `<img src="${escapeHtml(theme.logo)}" alt="${escapeHtml(p.company)}" />`
                : escapeHtml(theme.icon)
            }
          </span>
          <div style="min-width:0">
            <div class="pj-strip-title">${escapeHtml(p.title)}</div>
            <div class="pj-strip-sub">${escapeHtml(p.role)}</div>
          </div>
        </div>
        ${
          primaryUrl
            ? `<a class="pj-strip-cta" href="${escapeHtml(primaryUrl)}" target="_blank" rel="noopener">${escapeHtml(theme.cta)} ↗</a>`
            : `<span class="pj-strip-cta" style="opacity:0.85">${escapeHtml(p.company)}</span>`
        }
      </div>
    </article>`;
  };

  const renderArchiveCollection = (caseStudies) => `<section class="pj-collection pj-collection--wide" aria-label="Case studies and teardowns">
    <div class="pj-collection-head">
      <div>
        <span class="label">Archive · 2024 Case Studies</span>
        <h2 class="pj-collection-title">${caseStudies.length} PRDs, RCAs &amp; product teardowns</h2>
      </div>
      <span class="pj-collection-count">${caseStudies.length} Artifacts</span>
    </div>
    <div class="pj-case-grid">
      ${caseStudies
        .map((c, i) => {
          const url = c.links?.[0]?.url || `#${c.slug}`;
          const isExt = Boolean(c.links?.[0]?.url);
          const logo = caseLogos[c.slug];
          const tag = getFormatTag(c);
          return `<a class="pj-case-card" id="${escapeHtml(c.slug)}" href="${escapeHtml(url)}"${isExt ? ' target="_blank" rel="noopener"' : ''}>
            <div class="pj-case-left">
              <span class="pj-case-badge" style="${logo ? '' : `background:${pastelPalette[i % pastelPalette.length]}`}">
                ${logo ? `<img src="${escapeHtml(logo)}" alt="${escapeHtml(c.title)}" />` : escapeHtml(getInitials(c.title))}
              </span>
              <div style="min-width:0">
                <div class="pj-case-title">${escapeHtml(c.title)}</div>
                <div class="pj-case-sub">${escapeHtml(c.company)} · ${escapeHtml(c.topic)}</div>
              </div>
            </div>
            <div class="pj-case-right">
              <span class="pj-case-tag">${escapeHtml(tag)}</span>
              <span class="pj-case-arrow" aria-hidden="true">↗</span>
            </div>
          </a>`;
        })
        .join('')}
    </div>
  </section>`;

  const render = () => {
    chipsEl.innerHTML = categories
      .map((cat) => {
        const count = cfg.projects.filter((p) => matchesCategory(p, cat)).length;
        return `<button class="filter-chip" data-cat="${escapeHtml(cat)}" aria-pressed="${cat === active}">${escapeHtml(cat)} <span class="chip-count">${count}</span></button>`;
      })
      .join('');

    if (active === 'All') {
      const bySlug = Object.fromEntries(cfg.projects.map((p) => [p.slug, p]));
      const caseStudies = cfg.projects.filter((p) => !coreSlugs.has(p.slug));
      const ordered = [
        bySlug['hackathon-platform'] ? renderProjectCard(bySlug['hackathon-platform'], 0) : '',
        bySlug['gold-sip'] ? renderProjectCard(bySlug['gold-sip'], 1) : '',
        bySlug.helioai ? renderProjectCard(bySlug.helioai, 2) : '',
        bySlug['gosats-shopping-ai'] ? renderProjectCard(bySlug['gosats-shopping-ai'], 3) : '',
        bySlug['ai-resume-builder'] ? renderProjectCard(bySlug['ai-resume-builder'], 4) : '',
        bySlug['loan-assist'] ? renderProjectCard(bySlug['loan-assist'], 5) : '',
        bySlug.projectset ? renderProjectCard(bySlug.projectset, 6) : '',
        bySlug.orderly ? renderProjectCard(bySlug.orderly, 7) : '',
        caseStudies.length ? renderArchiveCollection(caseStudies) : ''
      ];
      bentoEl.innerHTML = ordered.join('');
    } else {
      const items = cfg.projects.filter((p) => matchesCategory(p, active));
      bentoEl.innerHTML = items.map((p, i) => renderProjectCard(p, i)).join('');
    }

    chipsEl.querySelectorAll('.filter-chip').forEach((b) => {
      b.addEventListener('click', () => {
        active = b.dataset.cat;
        render();
      });
    });

    bentoEl.querySelectorAll('[data-embed-url]').forEach((btn) => {
      btn.addEventListener('click', () => {
        let dlg = document.querySelector('.pj-embed-dialog');
        if (!dlg) {
          dlg = document.createElement('dialog');
          dlg.className = 'pj-embed-dialog';
          dlg.innerHTML = `<div class="pj-embed-head">
            <span class="pj-embed-title"></span>
            <button type="button" class="pj-work-btn" data-close-embed>Close</button>
          </div>
          <div class="pj-embed-body"></div>`;
          document.body.appendChild(dlg);
          dlg.querySelector('[data-close-embed]').addEventListener('click', () => dlg.close());
          dlg.addEventListener('click', (e) => {
            if (e.target === dlg) dlg.close();
          });
          dlg.addEventListener('close', () => {
            dlg.querySelector('.pj-embed-body').innerHTML = '';
          });
        }
        dlg.querySelector('.pj-embed-title').textContent = btn.dataset.embedTitle || 'LinkedIn Post';
        dlg.querySelector('.pj-embed-body').innerHTML = `<iframe src="${escapeHtml(btn.dataset.embedUrl)}" height="565" width="504" frameborder="0" allowfullscreen="" title="Embedded post"></iframe>`;
        dlg.showModal();
      });
    });
  };

  if (workEl) {
    const companies = [
      {
        name: 'HCL GUVI',
        desc: 'Associate Product Manager · EdTech & AI platforms',
        logo: '/assets/logos/guvi.png',
        bg: '#10b981',
        cta: 'Read',
        url: '/about/'
      },
      {
        name: 'YourLio AI (HelioAI)',
        desc: 'Associate PM Trainee · AI SaaS for Shopify brands',
        logo: '/assets/logos/yourlio.png',
        bg: '#6366f1',
        cta: 'Visit',
        url: 'https://yourlio.com/channels/email',
        ext: true
      },
      {
        name: 'GoSats',
        desc: 'Product Management Intern · Digital Gold SIP',
        logo: '/assets/logos/gosats.png',
        bg: '#18181b',
        cta: 'Press',
        url: 'https://mediabrief.com/gosats-launches-sip-to-streamline-digital-gold-investments/',
        ext: true
      },
      {
        name: 'Spring Money',
        desc: 'Product Management Intern · Fintech & Loan Assist',
        logo: '/assets/logos/springmoney.png',
        bg: '#0ea5e9',
        cta: 'Cert',
        url: 'https://drive.google.com/file/d/1ESeE-jZYd3f6p_UuhC2RmycQ-Oe1Hvc-/view?usp=drive_link',
        ext: true
      },
      {
        name: 'ProjectSet',
        desc: 'AI Product Builder · Contextual AI Mentor & EdTech',
        logo: '/assets/logos/projectset.png',
        light: true,
        bg: '#ffffff',
        cta: 'Visit',
        url: 'https://projectset.com',
        ext: true
      }
    ];
    workEl.innerHTML = companies
      .map(
        (c) => `<div class="pj-work-row">
          <div class="pj-work-left">
            <span class="pj-work-icon${c.light ? ' pj-icon--light' : ''}" style="background:${c.bg}">
              <img src="${escapeHtml(c.logo)}" alt="${escapeHtml(c.name)}" />
            </span>
            <div style="min-width:0">
              <div class="pj-work-name">${escapeHtml(c.name)}</div>
              <div class="pj-work-desc">${escapeHtml(c.desc)}</div>
            </div>
          </div>
          <a class="pj-work-btn" href="${escapeHtml(c.url)}"${c.ext ? ' target="_blank" rel="noopener"' : ''}>${escapeHtml(c.cta)}</a>
        </div>`
      )
      .join('');
  }

  render();
}

export async function initNewsletterPage() {
  const root = document.querySelector('[data-newsletter-root]');
  if (!root) return;
  const cfg = await loadConfig();
  const feed = root.querySelector('.messages-feed');
  const quickEl = root.querySelector('.ms-quick');
  const form = root.querySelector('.ms-compose');

  for (const msg of cfg.newsletter.chatIntro) {
    feed.insertAdjacentHTML('beforeend', `<div class="bubble them">${escapeHtml(msg)}</div>`);
  }

  for (const issue of cfg.newsletter.issues) {
    feed.insertAdjacentHTML('beforeend', `<div class="bubble them"><strong>${escapeHtml(issue.status)}:</strong> ${escapeHtml(issue.title)}</div>`);
  }

  quickEl.innerHTML = cfg.newsletter.quickReplies
    .map((qr, i) => `<button class="filter-chip" data-qr="${i}">${escapeHtml(qr.q)}</button>`)
    .join('');

  quickEl.querySelectorAll('[data-qr]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const qr = cfg.newsletter.quickReplies[Number(btn.dataset.qr)];
      feed.insertAdjacentHTML('beforeend', `<div class="bubble me">${escapeHtml(qr.q)}</div>`);
      playChime(587.33, 880);
      setTimeout(() => {
        feed.insertAdjacentHTML('beforeend', `<div class="bubble them">${escapeHtml(qr.a)}</div>`);
        feed.scrollTop = feed.scrollHeight;
      }, 350);
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = form.querySelector('.ms-input');
    const email = input.value.trim();
    if (!email) return;
    feed.insertAdjacentHTML('beforeend', `<div class="bubble me">${escapeHtml(email)}</div>`);
    input.value = '';
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      feed.insertAdjacentHTML('beforeend', `<div class="bubble them">${escapeHtml(data.message || data.error || 'Saved!')}</div>`);
      playChime(659.25, 1046.5);
    } catch {
      feed.insertAdjacentHTML('beforeend', `<div class="bubble them">Could not connect right now.</div>`);
    }
  });
}

export async function initBooks() {
  const root = document.querySelector('[data-books-root]');
  if (!root) return;
  const cfg = await loadConfig();
  const chipsEl = root.querySelector('.chip-row');
  const gridEl = root.querySelector('.archive-grid');
  const books = cfg.books || [];
  const topics = ['All', ...new Set(books.map((b) => b.topic))];
  let active = 'All';

  const render = () => {
    chipsEl.innerHTML = topics
      .map((c) => `<button class="filter-chip" aria-pressed="${c === active}">${escapeHtml(c)}</button>`)
      .join('');

    const items = active === 'All' ? books : books.filter((b) => b.topic === active);
    gridEl.innerHTML = items
      .map(
        (b) => `<article class="archive-card" id="${escapeHtml(b.slug)}">
          <div style="display:flex;gap:18px;align-items:flex-start">
            <img src="${escapeHtml(b.cover)}" alt="${escapeHtml(b.title)}" style="width:92px;height:136px;object-fit:cover;border-radius:10px;border:1px solid var(--line);flex-shrink:0;box-shadow:0 8px 20px rgba(0,0,0,0.28)" loading="lazy" />
            <div style="min-width:0">
              <span class="label">${escapeHtml(b.topic)} · ${escapeHtml(String(b.year))}</span>
              <h2 style="margin:6px 0 4px;font-size:20px;line-height:1.25">${escapeHtml(b.title)}</h2>
              <div class="small" style="color:var(--muted)">${escapeHtml(b.author)}</div>
            </div>
          </div>
        </article>`
      )
      .join('');

    chipsEl.querySelectorAll('.filter-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        active = btn.textContent;
        render();
      });
    });
  };
  render();
}

function drawGlobe(canvas) {
  const ctx = canvas.getContext('2d');
  let angle = 0;
  let tilt = 0.2;
  let zoom = 1;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.style.cursor = 'grabbing';
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    angle += (e.clientX - lastX) * 0.008;
    tilt = Math.max(-0.8, Math.min(0.8, tilt + (e.clientY - lastY) * 0.006));
    lastX = e.clientX;
    lastY = e.clientY;
  });
  window.addEventListener('pointerup', () => {
    dragging = false;
    canvas.style.cursor = 'grab';
  });
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      zoom = Math.max(0.7, Math.min(1.6, zoom - e.deltaY * 0.001));
    },
    { passive: false }
  );

  const dots = [];
  for (let lat = -75; lat <= 75; lat += 15) {
    const r = Math.cos((lat * Math.PI) / 180);
    const count = Math.max(6, Math.round(r * 24));
    for (let i = 0; i < count; i++) {
      dots.push({ lat: (lat * Math.PI) / 180, lon: (i / count) * Math.PI * 2 });
    }
  }

  const frame = () => {
    const w = (canvas.width = canvas.clientWidth * devicePixelRatio);
    const h = (canvas.height = canvas.clientHeight * devicePixelRatio);
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;
    const R = Math.min(w, h) * 0.38 * zoom;

    ctx.strokeStyle = 'rgba(127, 127, 140, 0.22)';
    ctx.lineWidth = 1.5 * devicePixelRatio;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();

    for (const d of dots) {
      const lon = d.lon + angle;
      const x3 = Math.cos(d.lat) * Math.sin(lon);
      const y3 = Math.sin(d.lat) * Math.cos(tilt) - Math.cos(d.lat) * Math.cos(lon) * Math.sin(tilt);
      const z3 = Math.sin(d.lat) * Math.sin(tilt) + Math.cos(d.lat) * Math.cos(lon) * Math.cos(tilt);
      if (z3 > -0.15) {
        const px = cx + x3 * R;
        const py = cy - y3 * R;
        const alpha = 0.25 + Math.max(0, z3) * 0.75;
        ctx.fillStyle = `rgba(47, 208, 138, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(px, py, 2.2 * devicePixelRatio, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (!dragging) angle += 0.005;
    requestAnimationFrame(frame);
  };
  frame();
}

export async function initActivity() {
  const root = document.querySelector('[data-activity-root]');
  if (!root) return;
  const globeCanvas = root.querySelector('.globe-canvas');
  if (globeCanvas) drawGlobe(globeCanvas);

  try {
    const [act, built, trace] = await Promise.all([
      fetch('/api/activity').then((r) => r.json()),
      fetch('/activity/built.json').then((r) => r.json()),
      fetch('/cdn-cgi/trace').then((r) => r.text()).catch(() => 'colo=EDGE'),
    ]);
    const coloMatch = trace.match(/colo=([A-Z]+)/);
    root.querySelector('[data-act-today]').textContent = act.today.now;
    root.querySelector('[data-act-week]').textContent = act.week.now;
    root.querySelector('[data-act-countries]').textContent = act.countries.now;
    root.querySelector('[data-act-colo]').textContent = coloMatch ? coloMatch[1] : 'EDGE';
    root.querySelector('[data-act-lh]').textContent = act.lighthouse ? `${act.lighthouse.performance} / ${act.lighthouse.accessibility} / ${act.lighthouse.bestPractices} / ${act.lighthouse.seo}` : 'Measured on deploy';
    root.querySelector('[data-act-build]').textContent = `${built.commits} commits · ${built.stack}`;
    root.querySelector('[data-act-places]').innerHTML = (act.places || []).length
      ? act.places.map((p) => `<div class="stat-row"><span>${escapeHtml(p.country)}</span><span class="stat-badge">${p.visits}</span></div>`).join('')
      : '<div class="small">No aggregated country visits recorded yet.</div>';
    root.querySelector('[data-act-latest]').innerHTML = (act.latest || []).length
      ? act.latest.slice(0, 6).map((l) => `<div class="stat-row"><span>${escapeHtml(l.country)} → ${escapeHtml(l.section)}</span><span class="label">${escapeHtml(l.at.slice(11, 19))}Z</span></div>`).join('')
      : '<div class="small">No recent requests recorded yet.</div>';
  } catch {
    // Ignore
  }
}
