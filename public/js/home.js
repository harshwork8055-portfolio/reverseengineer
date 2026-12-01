import { loadConfig, escapeHtml, readStorage, writeStorage } from './utils.js';
import { playChime } from './audio.js';

function getNextWeekdays(count = 3) {
  const days = [];
  const d = new Date();
  while (days.length < count) {
    d.setDate(d.getDate() + 1);
    const day = d.getDay();
    if (day !== 0 && day !== 6) {
      days.push(new Date(d));
    }
  }
  return days;
}

function renderSparkline(series = []) {
  if (!series.length) return '';
  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = max - min || 1;
  const w = 72;
  const h = 24;
  const pts = series
    .map((v, i) => {
      const x = (i / Math.max(series.length - 1, 1)) * w;
      const y = h - ((v - min) / span) * (h - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none"><polyline points="${pts}" stroke="var(--sys-green)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

export async function initHome() {
  const cfg = await loadConfig();
  const { person } = cfg;

  // 1. Intro Tile
  const introEl = document.querySelector('[data-tile="intro"]');
  if (introEl) {
    introEl.innerHTML = `
      <div>
        <span class="label">${escapeHtml(person.role)} · ${escapeHtml(person.location)}</span>
        <h1 class="intro-title" style="margin-top:10px">${escapeHtml(person.headline)}</h1>
      </div>
      <div class="intro-copy">
        ${person.bioParagraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
      </div>
    `;
  }

  // 2. Avatar / Siri Memoji Tile
  const avatarTile = document.querySelector('[data-tile="avatar"]');
  if (avatarTile) {
    let isMemoji = readStorage('sam-look') === 'memoji';
    const renderAvatar = () => {
      const art = avatarTile.querySelector('.avatar-art');
      if (!art) return;
      art.innerHTML = isMemoji
        ? `<div style="font-size:108px;line-height:1;filter:drop-shadow(0 12px 24px rgba(0,0,0,0.4))">🧑‍💻</div>`
        : `<svg viewBox="0 0 160 160" width="160" height="160" style="image-rendering:pixelated">
             <rect x="44" y="28" width="72" height="24" fill="#2fd08a"/>
             <rect x="44" y="52" width="72" height="56" fill="#ffd2a8"/>
             <rect x="60" y="68" width="10" height="10" fill="#111116"/>
             <rect x="90" y="68" width="10" height="10" fill="#111116"/>
             <rect x="68" y="88" width="24" height="6" fill="#d97b66"/>
             <rect x="36" y="108" width="88" height="44" rx="12" fill="#007aff"/>
           </svg>`;
    };
    renderAvatar();

    const siriBtn = avatarTile.querySelector('.siri-pill');
    const promptBar = avatarTile.querySelector('.siri-prompt-bar');
    siriBtn?.addEventListener('click', () => {
      avatarTile.classList.add('siri-active');
      playChime(523.25, 987.77);
      if (promptBar) {
        promptBar.textContent = isMemoji ? '“Switch back to Pixel Art”' : '“Turn me into a Memoji”';
        promptBar.classList.add('visible');
      }
      setTimeout(() => {
        isMemoji = !isMemoji;
        writeStorage('sam-look', isMemoji ? 'memoji' : 'pixel');
        renderAvatar();
        avatarTile.classList.remove('siri-active');
        promptBar?.classList.remove('visible');
      }, 1100);
    });
  }

  // 3. Office Hours / Calendar Tile
  const officeEl = document.querySelector('[data-tile="office"]');
  if (officeEl) {
    const now = new Date();
    const dayName = now.toLocaleDateString('en-US', { weekday: 'long' });
    const dayNum = now.getDate();
    const slots = getNextWeekdays(3);
    officeEl.innerHTML = `
      <div class="cal-head">
        <div>
          <div class="cal-day">${escapeHtml(dayName)}</div>
          <div class="cal-date">${dayNum}</div>
        </div>
        <span class="cal-helped">${escapeHtml(person.officeHours.helpedCount)}</span>
      </div>
      <div class="cal-slots">
        ${slots
          .map((d) => {
            const label = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
            const mailto = `mailto:${encodeURIComponent(person.email)}?subject=${encodeURIComponent('Office hours: ' + label)}`;
            return `<a class="cal-slot" href="${mailto}">
              <span class="cal-slot-left"><span class="cal-bar"></span><span>${escapeHtml(label)}</span></span>
              <span class="cal-pill">${escapeHtml(person.officeHours.duration)}</span>
            </a>`;
          })
          .join('')}
      </div>
    `;
  }

  // 4. App Switcher Tile
  const switcherEl = document.querySelector('[data-tile="switcher"]');
  if (switcherEl) {
    let activeId = cfg.switcherApps[0]?.id;
    const renderSwitcher = () => {
      const activeApp = cfg.switcherApps.find((a) => a.id === activeId) || cfg.switcherApps[0];
      switcherEl.innerHTML = `
        <div class="switcher-head">
          <h2 class="tile-heading">Where to find me</h2>
          <span class="label">${escapeHtml(activeApp.name)}</span>
        </div>
        <div class="switcher-links">
          ${activeApp.links
            .map(
              (l) => `<a class="switcher-link" href="${escapeHtml(l.url)}">
                <span class="switcher-link-title">${escapeHtml(l.title)}</span>
                <span class="switcher-link-meta">${escapeHtml(l.meta)} ↗</span>
              </a>`
            )
            .join('')}
        </div>
        <div class="dock">
          ${cfg.switcherApps
            .map(
              (app) => `<button class="dock-btn ${app.id === activeId ? 'active' : ''}" data-app="${escapeHtml(app.id)}" style="background:${escapeHtml(app.color)}" title="${escapeHtml(app.name)}">${escapeHtml(app.glyph)}</button>`
            )
            .join('')}
        </div>
      `;
      switcherEl.querySelectorAll('.dock-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeId = btn.dataset.app;
          renderSwitcher();
        });
      });
    };
    renderSwitcher();
  }

  // 5. Newsletter / Mail Tile
  const mailEl = document.querySelector('[data-tile="newsletter"]');
  if (mailEl) {
    mailEl.innerHTML = `
      <div class="mail-shell">
        <div class="mail-sidebar">
          <div>
            <div class="label" style="margin-bottom:8px">Favourites</div>
            <div class="mail-nav-item active"><span>Inbox</span><span>${escapeHtml(cfg.newsletter.subscriberBadge)}</span></div>
            <div class="mail-nav-item"><span>${escapeHtml(cfg.newsletter.name)}</span></div>
          </div>
          <a class="mail-sub-btn" href="/newsletter/">Subscribe</a>
        </div>
        <div class="mail-list">
          ${cfg.newsletter.issues
            .map(
              (issue) => `<a class="mail-row" href="/newsletter/#${escapeHtml(issue.id)}">
                <span class="mail-dot ${issue.unread ? 'unread' : ''}"></span>
                <div>
                  <div class="mail-row-title">${escapeHtml(issue.title)}</div>
                  <div class="mail-row-preview">${escapeHtml(issue.preview)}</div>
                </div>
              </a>`
            )
            .join('')}
        </div>
      </div>
    `;
  }

  // 6. Photos Tile + EXIF Drawer
  const photosEl = document.querySelector('[data-tile="photos"]');
  if (photosEl && cfg.photos?.length) {
    let idx = 0;
    let exifOpen = false;
    const renderPhotos = () => {
      const p = cfg.photos[idx];
      photosEl.innerHTML = `
        <div class="photos-canvas" style="background:${p.gradient}">
          <div class="photos-bars">
            ${cfg.photos.map((_, i) => `<span class="photos-bar ${i === idx ? 'active' : ''}"></span>`).join('')}
          </div>
          <div class="photos-footer">
            <div>
              <div style="font-weight:600;font-size:15px">${escapeHtml(p.caption)}</div>
              <div style="font-size:12px;opacity:.8">${escapeHtml(p.date)}</div>
            </div>
            <button class="photos-info-btn" aria-label="Photo details">i</button>
          </div>
          <div class="photos-exif ${exifOpen ? 'open' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span class="label" style="color:#fff">EXIF Details</span>
              <button class="photos-info-btn" aria-label="Close">×</button>
            </div>
            <div style="font-size:13px;display:flex;flex-direction:column;gap:6px">
              <div><strong>Camera:</strong> ${escapeHtml(p.camera)}</div>
              <div><strong>Lens:</strong> ${escapeHtml(p.lens)}</div>
              <div><strong>Resolution:</strong> ${escapeHtml(p.mp)}</div>
              <div><strong>Captured:</strong> ${escapeHtml(p.date)}</div>
            </div>
          </div>
        </div>
      `;
      photosEl.querySelector('.photos-canvas')?.addEventListener('click', (e) => {
        if (e.target.closest('.photos-info-btn')) {
          e.stopPropagation();
          exifOpen = !exifOpen;
        } else if (!exifOpen) {
          idx = (idx + 1) % cfg.photos.length;
        }
        renderPhotos();
      });
    };
    renderPhotos();
  }

  // 7. Spotify Tile
  const spotifyEl = document.querySelector('[data-tile="spotify"]');
  if (spotifyEl && cfg.playlists?.length) {
    let activeIdx = 0;
    let playing = false;
    let progress = 35;
    setInterval(() => {
      if (!playing) return;
      progress = (progress + 2) % 100;
      const fill = spotifyEl.querySelector('.spotify-progress-fill');
      if (fill) fill.style.width = `${progress}%`;
    }, 500);

    const renderSpotify = () => {
      const pl = cfg.playlists[activeIdx];
      spotifyEl.innerHTML = `
        <div class="spotify-hero" style="background:${pl.coverBg}">
          <div style="display:flex;align-items:center;gap:14px">
            <div class="spotify-cover" style="background:rgba(0,0,0,0.28)">🎵</div>
            <div>
              <div class="label" style="color:rgba(255,255,255,0.8)">Playlist</div>
              <div style="font-size:20px;font-weight:700">${escapeHtml(pl.title)}</div>
              <div style="font-size:12px;opacity:.85">${pl.tracks} tracks</div>
            </div>
          </div>
          <a href="${escapeHtml(pl.url)}" target="_blank" rel="noopener" style="font-size:12px;font-weight:700;padding:7px 12px;border-radius:999px;background:rgba(0,0,0,0.35)">Spotify ↗</a>
        </div>
        <div class="spotify-list">
          ${cfg.playlists
            .map(
              (item, i) => `<button class="spotify-item ${i === activeIdx ? 'active' : ''}" data-pl="${i}">
                <span style="width:28px;height:28px;border-radius:8px;background:${item.coverBg};flex-shrink:0"></span>
                <span style="overflow:hidden">
                  <div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtml(item.title)}</div>
                  <div style="font-size:11px;color:var(--muted)">${item.tracks} songs</div>
                </span>
              </button>`
            )
            .join('')}
        </div>
        <div class="spotify-mini">
          <button class="ff-btn" data-play>${playing ? '⏸ Pause' : '▶ Preview'}</button>
          <div class="spotify-progress"><div class="spotify-progress-fill" style="width:${progress}%"></div></div>
          <span class="label">3:42</span>
        </div>
      `;
      spotifyEl.querySelectorAll('[data-pl]').forEach((b) => {
        b.addEventListener('click', () => {
          activeIdx = Number(b.dataset.pl);
          renderSpotify();
        });
      });
      spotifyEl.querySelector('[data-play]')?.addEventListener('click', () => {
        playing = !playing;
        renderSpotify();
      });
    };
    renderSpotify();
  }

  // 8. Find My Animated Route Tile
  const findmyEl = document.querySelector('[data-tile="findmy"]');
  if (findmyEl) {
    findmyEl.innerHTML = `
      <div class="findmy-wrap">
        <svg class="findmy-svg" viewBox="0 0 320 320" preserveAspectRatio="xMidYMid slice">
          <rect width="320" height="320" fill="var(--card)"/>
          <g stroke="var(--line)" stroke-width="2" fill="none">
            <path d="M0 70 Q160 90 320 60"/>
            <path d="M0 160 Q140 140 320 180"/>
            <path d="M0 250 Q180 230 320 260"/>
            <path d="M80 0 Q100 160 70 320"/>
            <path d="M180 0 Q160 160 200 320"/>
            <path d="M260 0 Q240 160 270 320"/>
          </g>
          <path class="findmy-route-line" d="" fill="none" stroke="var(--sys-blue)" stroke-width="3" stroke-dasharray="5 5" opacity="0.55"/>
          <g class="findmy-avatar" transform="translate(160,160)">
            <circle r="18" fill="rgba(0,122,255,0.22)"/>
            <circle r="10" fill="var(--sys-blue)" stroke="#fff" stroke-width="2.5"/>
          </g>
        </svg>
        <div class="findmy-badge">📍 ${escapeHtml(person.cityLabel)}</div>
      </div>
    `;
    try {
      const route = await (await fetch('/assets/map/route.json')).json();
      const pts = route.points || [];
      if (pts.length) {
        const line = findmyEl.querySelector('.findmy-route-line');
        line?.setAttribute('d', 'M' + pts.map((p) => p.join(',')).join(' L') + ' Z');
        const avatar = findmyEl.querySelector('.findmy-avatar');
        let frame = 0;
        setInterval(() => {
          frame = (frame + 1) % pts.length;
          const [x, y] = pts[frame];
          avatar?.setAttribute('transform', `translate(${x},${y})`);
        }, 350);
      }
    } catch {
      // Ignore route load error
    }
  }

  // 9. Contact Card Tile
  const contactEl = document.querySelector('[data-tile="contact"]');
  if (contactEl) {
    contactEl.innerHTML = `
      <div>
        <div class="label">Contact Card</div>
        <h2 class="tile-heading" style="margin-top:6px">${escapeHtml(person.name)}</h2>
        <div class="small" style="margin-top:4px">${escapeHtml(person.role)}</div>
      </div>
      <div>
        <button class="ff-btn" data-copy-email style="width:100%;margin-bottom:10px;padding:9px 12px">${escapeHtml(person.email)} · Copy</button>
        <div class="contact-actions">
          <a class="contact-btn" href="mailto:${escapeHtml(person.email)}"><span>✉️</span><span>Mail</span></a>
          <a class="contact-btn" href="${escapeHtml(person.socials.linkedin)}" target="_blank" rel="noopener"><span>💼</span><span>LinkedIn</span></a>
          <a class="contact-btn" href="${escapeHtml(person.socials.x)}" target="_blank" rel="noopener"><span>𝕏</span><span>X</span></a>
          <a class="contact-btn" href="/assets/contact.vcf" download="contact.vcf"><span>🪪</span><span>Save</span></a>
        </div>
      </div>
    `;
    const copyBtn = contactEl.querySelector('[data-copy-email]');
    copyBtn?.addEventListener('click', async () => {
      await navigator.clipboard?.writeText(person.email);
      copyBtn.textContent = 'Copied to clipboard ✓';
      setTimeout(() => {
        copyBtn.textContent = `${person.email} · Copy`;
      }, 1800);
    });
  }

  // 10. Featured Project / App Store Tile
  const featEl = document.querySelector('[data-tile="featured"]');
  if (featEl) {
    const fp = cfg.featuredProject;
    featEl.innerHTML = `
      <div style="padding:28px">
        <span class="label" style="color:rgba(255,255,255,0.75)">${escapeHtml(fp.badge)}</span>
        <h2 style="margin:8px 0 0;font-size:32px;letter-spacing:-0.02em">${escapeHtml(fp.title)}</h2>
      </div>
      <div class="featured-banner">
        <div style="font-size:13px;color:rgba(255,255,255,0.85)">${escapeHtml(fp.subtitle)}</div>
        <a class="featured-get" href="${escapeHtml(fp.url)}">${escapeHtml(fp.cta)}</a>
      </div>
    `;
  }

  // 11. Books Tile
  const booksEl = document.querySelector('[data-tile="books"]');
  if (booksEl) {
    booksEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div>
          <span class="label">Bookshelf</span>
          <h2 class="tile-heading" style="margin-top:4px">On my shelf</h2>
        </div>
        <a class="ff-btn" href="/books/">All ${cfg.books.length} →</a>
      </div>
      <div class="books-shelf">
        ${cfg.books
          .slice(0, 3)
          .map(
            (b) => `<a class="book-cover-mini" href="/books/#${escapeHtml(b.slug)}" style="background:${escapeHtml(b.color)}">
              <span>${escapeHtml(b.title)}</span>
              <span style="font-size:9px;opacity:.85">${escapeHtml(b.author)}</span>
            </a>`
          )
          .join('')}
      </div>
    `;
  }

  // 12. Stats / Stocks Tile (/api/stats)
  const statsEl = document.querySelector('[data-tile="stats"]');
  if (statsEl) {
    const loadStats = async () => {
      try {
        const data = await (await fetch('/api/stats')).json();
        const rows = [
          { label: 'Visitors Today', val: data.today.now, series: data.today.series },
          { label: 'Countries', val: data.countries.now, series: data.countries.series },
          { label: 'Visitors Week', val: data.week.now, series: data.week.series },
        ];
        statsEl.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span class="label">Live Telemetry</span>
            <a href="/activity/" style="font-size:12px;color:var(--sys-blue);font-weight:600">Activity ↗</a>
          </div>
          <div>
            ${rows
              .map(
                (r) => `<div class="stat-row">
                  <span style="font-size:12px;font-weight:600">${r.label}</span>
                  ${renderSparkline(r.series)}
                  <span class="stat-badge">${r.val}</span>
                </div>`
              )
              .join('')}
          </div>
        `;
      } catch {
        // Ignore
      }
    };
    loadStats();
    setInterval(loadStats, 300000);
  }

  // 13. Session-Once iMessage Notification
  if (!sessionStorage.getItem('imessage-seen')) {
    const toast = document.querySelector('.imessage-toast');
    if (toast) {
      let triggered = false;
      const onScroll = () => {
        if (triggered) return;
        triggered = true;
        window.removeEventListener('scroll', onScroll);
        setTimeout(() => {
          sessionStorage.setItem('imessage-seen', '1');
          toast.classList.add('open');
          playChime(659.25, 987.77);
        }, 4000);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      toast.querySelector('[data-close-toast]')?.addEventListener('click', () => toast.classList.remove('open'));
    }
  }
}
