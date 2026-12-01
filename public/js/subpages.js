import { loadConfig, escapeHtml, readJSON, writeJSON, readStorage, writeStorage } from './utils.js';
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
    .map(
      (s) => `<section class="notes-section" id="${escapeHtml(s.id)}">
        <h2>${escapeHtml(s.title)}</h2>
        <p class="small" style="font-size:16px;line-height:1.65">${escapeHtml(s.body)}</p>
      </section>`
    )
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
        (w) => `<article class="archive-card" id="${escapeHtml(w.slug)}">
          <div>
            <span class="label">${escapeHtml(w.topic)} · ${escapeHtml(w.readTime)}</span>
            <h2 style="margin:8px 0 6px;font-size:20px">${escapeHtml(w.title)}</h2>
            <p class="small">${escapeHtml(w.summary)}</p>
          </div>
          <div class="label">${escapeHtml(w.date)}</div>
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
            <span class="label">${escapeHtml(p.topic)} · ${escapeHtml(p.period)}</span>
            <h2 style="margin:8px 0 6px;font-size:20px">${escapeHtml(p.title)}</h2>
            <p class="small">${escapeHtml(p.summary)}</p>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span class="label">${escapeHtml(p.role)}</span>
            <a class="ff-btn" href="${escapeHtml(p.url)}" target="_blank" rel="noopener">View ↗</a>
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
      feed.insertAdjacentHTML('beforeend', `<div class="bubble them">${escapeHtml(data.message || data.error || 'Subscribed!')}</div>`);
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
  const topics = ['All', ...new Set(cfg.books.map((b) => b.topic))];
  let active = 'All';
  let ratings = {};
  const mine = readJSON('bk-mine', {});
  if (!readStorage('bk-voter') && crypto.randomUUID) {
    writeStorage('bk-voter', crypto.randomUUID());
  }

  try {
    const res = await (await fetch('/api/ratings')).json();
    ratings = res.ratings || {};
  } catch {
    ratings = {};
  }

  const render = () => {
    chipsEl.innerHTML = topics
      .map((t) => `<button class="filter-chip" aria-pressed="${t === active}">${escapeHtml(t)}</button>`)
      .join('');
    const items = active === 'All' ? cfg.books : cfg.books.filter((b) => b.topic === active);
    gridEl.innerHTML = items
      .map((b) => {
        const r = ratings[b.slug] || { average: 0, count: 0 };
        const myScore = mine[b.slug] || Math.round(r.average);
        return `<article class="archive-card" id="${escapeHtml(b.slug)}">
          <div>
            <span class="label" style="color:${escapeHtml(b.color)}">${escapeHtml(b.topic)} · ${b.year}</span>
            <h2 style="margin:8px 0 4px;font-size:20px">${escapeHtml(b.title)}</h2>
            <div class="label" style="margin-bottom:10px">${escapeHtml(b.author)}</div>
            <p class="small">${escapeHtml(b.summary)}</p>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center">
            <div class="star-row" data-slug="${escapeHtml(b.slug)}">
              ${[1, 2, 3, 4, 5].map((n) => `<button class="star-btn ${n <= myScore ? 'lit' : ''}" data-star="${n}" aria-label="Rate ${n} stars">★</button>`).join('')}
            </div>
            <span class="label">${r.count ? `${r.average} (${r.count})` : 'Rate'}</span>
          </div>
        </article>`;
      })
      .join('');

    chipsEl.querySelectorAll('.filter-chip').forEach((b) => {
      b.addEventListener('click', () => {
        active = b.textContent;
        render();
      });
    });

    gridEl.querySelectorAll('.star-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const slug = btn.closest('.star-row').dataset.slug;
        const rating = Number(btn.dataset.star);
        mine[slug] = rating;
        writeJSON('bk-mine', mine);
        try {
          const res = await (
            await fetch('/api/ratings', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ slug, rating }),
            })
          ).json();
          if (res.rating) ratings[slug] = res.rating;
        } catch {
          // Ignore
        }
        render();
      });
    });
  };
  render();
}

function drawGlobe(canvas) {
  const ctx = canvas.getContext('2d');
  let angle = 0;
  const dots = [];
  for (let lat = -75; lat <= 75; lat += 15) {
    const r = Math.cos((lat * Math.PI) / 180);
    const count = Math.max(6, Math.round(r * 24));
    for (let i = 0; i < count; i++) {
      const lon = (i / count) * Math.PI * 2;
      dots.push({ lat: (lat * Math.PI) / 180, lon });
    }
  }

  const frame = () => {
    const w = (canvas.width = canvas.clientWidth * devicePixelRatio);
    const h = (canvas.height = canvas.clientHeight * devicePixelRatio);
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;
    const R = Math.min(w, h) * 0.38;

    ctx.strokeStyle = 'rgba(127, 127, 140, 0.22)';
    ctx.lineWidth = 1.5 * devicePixelRatio;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();

    for (const d of dots) {
      const lon = d.lon + angle;
      const x3 = Math.cos(d.lat) * Math.sin(lon);
      const y3 = Math.sin(d.lat);
      const z3 = Math.cos(d.lat) * Math.cos(lon);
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

    angle += 0.006;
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
    root.querySelector('[data-act-lh]').textContent = `${act.lighthouse.performance} / ${act.lighthouse.accessibility} / ${act.lighthouse.bestPractices} / ${act.lighthouse.seo}`;
    root.querySelector('[data-act-build]').textContent = `${built.commits} commits · ${built.stack}`;
    root.querySelector('[data-act-places]').innerHTML = (act.places || [])
      .map((p) => `<div class="stat-row"><span>${escapeHtml(p.country)}</span><span class="stat-badge">${p.visits}</span></div>`)
      .join('');
    root.querySelector('[data-act-latest]').innerHTML = (act.latest || [])
      .slice(0, 6)
      .map((l) => `<div class="stat-row"><span>${escapeHtml(l.country)} → ${escapeHtml(l.section)}</span><span class="label">${escapeHtml(l.at.slice(11, 19))}Z</span></div>`)
      .join('');
  } catch {
    // Ignore
  }
}
