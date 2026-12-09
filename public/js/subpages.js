import { loadConfig, escapeHtml } from './utils.js';
import { playChime } from './audio.js';

export async function initAbout() {
  const root = document.querySelector('[data-about-root]');
  if (!root) return;
  const cfg = await loadConfig();
  const sidebar = root.querySelector('.notes-sidebar');
  const body = root.querySelector('.notes-body');

  sidebar.innerHTML = cfg.about
    .map((s, i) => `<button class="notes-tab ${i === 0 ? 'active' : ''}" data-sec="${escapeHtml(s.id)}">${escapeHtml(s.title)}</button>`)
    .join('');

  body.innerHTML = cfg.about
    .map((s) => {
      if (s.groups) {
        return `<section class="notes-section" id="${escapeHtml(s.id)}">
          <h2>${escapeHtml(s.title)}</h2>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-top:12px">
            ${s.groups
              .map(
                (g) => `<div style="padding:14px;border-radius:14px;background:var(--card);border:1px solid var(--line)">
                  <div class="label" style="margin-bottom:8px">${escapeHtml(g.name)}</div>
                  <div style="display:flex;flex-wrap:wrap;gap:6px">
                    ${g.items.map((item) => `<span class="pb-selfie-pill" style="font-size:12px">${escapeHtml(item)}</span>`).join('')}
                  </div>
                </div>`
              )
              .join('')}
          </div>
        </section>`;
      }
      if (s.items) {
        return `<section class="notes-section" id="${escapeHtml(s.id)}">
          <h2>${escapeHtml(s.title)}</h2>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">
            ${s.items.map((item) => `<span class="pb-selfie-pill">${escapeHtml(item)}</span>`).join('')}
          </div>
        </section>`;
      }
      return `<section class="notes-section" id="${escapeHtml(s.id)}">
        <h2>${escapeHtml(s.title)}</h2>
        <p class="small" style="font-size:16px;line-height:1.65">${escapeHtml(s.body)}</p>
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

export async function initWriting() {
  const root = document.querySelector('[data-writing-root]');
  if (!root) return;
  const cfg = await loadConfig();
  const chipsEl = root.querySelector('.chip-row');
  const gridEl = root.querySelector('.archive-grid');
  const topics = ['All', ...new Set(cfg.writing.map((w) => w.topic))];
  let active = 'All';

  const render = () => {
    chipsEl.innerHTML = topics
      .map((t) => `<button class="filter-chip" aria-pressed="${t === active}">${escapeHtml(t)}</button>`)
      .join('');
    const items = active === 'All' ? cfg.writing : cfg.writing.filter((w) => w.topic === active);
    gridEl.innerHTML = items
      .map(
        (w) => `<a class="archive-card" id="${escapeHtml(w.slug)}" href="/writing/${escapeHtml(w.slug)}/">
          <div>
            <span class="label">${escapeHtml(w.topic)} · ${escapeHtml(w.status || 'Draft')}</span>
            <h2 style="margin:8px 0 6px;font-size:20px">${escapeHtml(w.title)}</h2>
            <p class="small">${escapeHtml(w.summary)}</p>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span class="label">${escapeHtml(w.date || 'Editorial backlog')}</span>
            <span class="label" style="color:var(--sys-blue)">${w.readTime ? `${escapeHtml(w.readTime)} →` : 'Read →'}</span>
          </div>
        </a>`
      )
      .join('');
    chipsEl.querySelectorAll('.filter-chip').forEach((b) => {
      b.addEventListener('click', () => {
        active = b.textContent;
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
      if (b.type === 'quote') return `<blockquote>${renderInline(b.text)}</blockquote>`;
      if (b.type === 'image') {
        return `<figure class="art-media-frame">
          <div class="art-media-inner" style="padding:0;overflow:hidden">
            <img src="${escapeHtml(b.src)}" alt="${escapeHtml(b.alt || '')}" loading="lazy" />
          </div>
          ${b.caption ? `<figcaption class="art-media-caption">${escapeHtml(b.caption)}</figcaption>` : ''}
        </figure>`;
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
  const chipsEl = root.querySelector('.chip-row');
  const gridEl = root.querySelector('.archive-grid');
  const topics = ['All', ...new Set(cfg.projects.map((p) => p.topic))];
  let active = 'All';

  const render = () => {
    chipsEl.innerHTML = topics
      .map((t) => `<button class="filter-chip" aria-pressed="${t === active}">${escapeHtml(t)}</button>`)
      .join('');
    const items = active === 'All' ? cfg.projects : cfg.projects.filter((p) => p.topic === active);
    gridEl.innerHTML = items
      .map(
        (p) => `<article class="archive-card" id="${escapeHtml(p.slug)}">
          <div>
            ${
              p.previewImage
                ? `<div style="margin-bottom:12px;border-radius:14px;overflow:hidden;border:1px solid var(--line)">
                     <img src="${escapeHtml(p.previewImage)}" alt="${escapeHtml(p.title)}" style="width:100%;height:160px;object-fit:cover;object-position:top;display:block" loading="lazy" />
                   </div>`
                : ''
            }
            <span class="label">${escapeHtml(p.company)} · ${escapeHtml(p.topic)}</span>
            <h2 style="margin:8px 0 4px;font-size:21px">${escapeHtml(p.title)}</h2>
            <div class="label" style="margin-bottom:10px">${escapeHtml(p.role)}</div>
            <p class="small">${escapeHtml(p.summary)}</p>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px">
              ${(p.outcomes || []).map((o) => `<span class="cal-pill">${escapeHtml(o)}</span>`).join('')}
            </div>
            ${
              p.links?.length
                ? `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px">
                     ${p.links.map((l) => `<a class="pb-selfie-pill" href="${escapeHtml(l.url)}" target="_blank" rel="noopener" style="font-size:12px;color:var(--sys-blue)">${escapeHtml(l.label)} ↗</a>`).join('')}
                   </div>`
                : ''
            }
            ${
              p.press?.length
                ? `<div style="margin-top:14px">
                     <div class="label" style="margin-bottom:6px">Press &amp; Media</div>
                     <div style="display:flex;flex-wrap:wrap;gap:8px">
                       ${p.press.map((m) => `<a class="pb-selfie-pill" href="${escapeHtml(m.url)}" target="_blank" rel="noopener" style="font-size:12px;color:var(--sys-blue)">${escapeHtml(m.outlet)} ↗</a>`).join('')}
                     </div>
                   </div>`
                : ''
            }
          </div>
          <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line)">
            <div class="label" style="margin-bottom:6px">Case study outline</div>
            <div class="small" style="font-size:12px">${escapeHtml((p.sections || []).join(' · '))}</div>
          </div>
        </article>`
      )
      .join('');
    chipsEl.querySelectorAll('.filter-chip').forEach((b) => {
      b.addEventListener('click', () => {
        active = b.textContent;
        render();
      });
    });
  };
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

  chipsEl.innerHTML = cfg.bookCategories
    .map((c) => `<span class="filter-chip" style="cursor:default">${escapeHtml(c)}</span>`)
    .join('');

  gridEl.innerHTML = `
    <article class="archive-card" style="grid-column:1/-1">
      <div>
        <span class="label">Status · Pending</span>
        <h2 style="margin:8px 0 6px;font-size:20px">Reading list awaiting confirmation</h2>
        <p class="small">Personal book recommendations, takeaways, and reading status will appear here once confirmed—no fabricated titles.</p>
      </div>
    </article>
  `;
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
