import { loadConfig, escapeHtml, readStorage, writeStorage } from './utils.js';
import { playChime, playClick } from './audio.js';
import { ICONS, AVATAR_PIXEL_SVG, AVATAR_MEMOJI_SVG, getPhotoScene } from './icons.js';

function getNextWeekdays(count = 3) {
  const days = [];
  const d = new Date();
  while (days.length < count) {
    d.setDate(d.getDate() + 1);
    const day = d.getDay();
    if (day !== 0 && day !== 6) days.push(new Date(d));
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

  // 01. Intro Tile — 2x2
  const introEl = document.querySelector('[data-tile="intro"]');
  if (introEl) {
    introEl.innerHTML = `
      <h1 class="intro-title">Harsh <span class="intro-muted">is an AI Product Manager &amp;</span> AI Automation Consultant <span class="intro-muted">in India.</span></h1>
      <hr class="intro-divider" />
      <div class="intro-copy">
        ${person.bioParagraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
      </div>
    `;
  }

  // 02. Interactive Avatar — Apple Intelligence Siri Morph (Pixel-art <-> 3D Memoji)
  const avatarTile = document.querySelector('[data-tile="avatar"]');
  if (avatarTile) {
    let isMemoji = readStorage('sam-look') === 'memoji';
    let animating = false;
    const pixelImg = avatarTile.querySelector('[data-avatar="pixel"]');
    const memojiImg = avatarTile.querySelector('[data-avatar="memoji"]');
    const siriLabel = avatarTile.querySelector('.siri-label');
    const askBar = avatarTile.querySelector('.siri-ask-bar');
    const askText = avatarTile.querySelector('.siri-ask-text');
    const sendBtn = avatarTile.querySelector('.siri-send-btn');
    const stage = avatarTile.querySelector('.avatar-stage');

    const syncAvatar = () => {
      pixelImg?.classList.toggle('active', !isMemoji);
      memojiImg?.classList.toggle('active', isMemoji);
      if (siriLabel) {
        siriLabel.textContent = isMemoji ? 'Change me back' : 'Memoji me';
      }
    };
    syncAvatar();

    const triggerSiriMorph = () => {
      if (animating) return;
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reducedMotion) {
        isMemoji = !isMemoji;
        writeStorage('sam-look', isMemoji ? 'memoji' : 'pixel');
        syncAvatar();
        return;
      }

      animating = true;
      const promptStr = isMemoji ? 'Change me back' : 'Turn me into a Memoji';

      avatarTile.classList.add('siri-active', 'siri-prompting');
      if (askText) {
        askText.textContent = 'Ask Siri...';
        askText.classList.add('placeholder');
      }
      sendBtn?.classList.remove('ready');
      askBar?.classList.add('visible');
      playChime(523.25, 880);

      // Type prompt character by character
      let idx = 0;
      setTimeout(() => {
        if (askText) {
          askText.textContent = '';
          askText.classList.remove('placeholder');
        }
        const typer = setInterval(() => {
          idx += 1;
          if (askText) askText.textContent = promptStr.slice(0, idx);
          if (idx >= promptStr.length) {
            clearInterval(typer);
            sendBtn?.classList.add('ready');

            // Submit -> blur & morph -> unblur
            setTimeout(() => {
              askBar?.classList.remove('visible');
              avatarTile.classList.add('siri-blur');
              playChime(659.25, 1046.5);

              setTimeout(() => {
                isMemoji = !isMemoji;
                writeStorage('sam-look', isMemoji ? 'memoji' : 'pixel');
                syncAvatar();

                setTimeout(() => {
                  avatarTile.classList.remove('siri-blur', 'siri-prompting', 'siri-active');
                  animating = false;
                }, 380);
              }, 420);
            }, 260);
          }
        }, 38);
      }, 220);
    };

    stage?.addEventListener('click', triggerSiriMorph);
    stage?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerSiriMorph();
      }
    });
  }

  // 03. Interactive Office Hours — 1x1 (2 dummy booked sessions + 3-state open slot)
  const officeEl = document.querySelector('[data-tile="office"]');
  if (officeEl) {
    const US_UK_EU_NAMES = [
      'Liam Carter',
      'Oliver Bennett',
      'Sophie Laurent',
      'Maya Lindqvist',
      'Ethan Brooks',
      'Clara Rossi',
      'Noah Meyer',
      'Hannah Weber',
      'Lucas Moreau',
      'Amelia Clarke',
    ];
    const COMPANY_BANK = [
      'Northstar Labs',
      'Veloce AI',
      'Kestrel Health',
      'FinchPay',
      'LumenOps',
      'Arcadia Commerce',
      'Brightline SaaS',
      'CortexFlow',
    ];
    const bookedName = US_UK_EU_NAMES[Math.floor(Math.random() * US_UK_EU_NAMES.length)];
    const bookedCompany = COMPANY_BANK[Math.floor(Math.random() * COMPANY_BANK.length)];

    const now = new Date();
    const dayName = now.toLocaleDateString('en-US', { weekday: 'long' });
    const dayNum = now.getDate();
    const slots = getNextWeekdays(3).map((d) => ({
      wk: d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
      num: d.getDate(),
      shortLabel: d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }),
      fullLabel: d.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' }),
    }));

    let mode = 'idle'; // 'idle' | 'pick' | 'requested'
    let requestedSlot = null;

    const buildMailto = (slot) => {
      const subject = 'Product Conversation — Harsh Raj';
      const body = `Hi Harsh,\n\nI'd like to book a 30-minute conversation.\n\nPreferred date: ${slot ? slot.fullLabel : ''}\nPreferred time:\nTopic:\n\nLooking forward to connecting.`;
      return `mailto:${encodeURIComponent(person.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    };

    const renderOffice = () => {
      let cardHtml = '';
      if (mode === 'idle') {
        cardHtml = `
          <button type="button" class="cal-open-card" data-open-slots>
            <div class="cal-open-title">Open slot · 30 min</div>
            <div class="cal-open-sub">Book it →</div>
          </button>
        `;
      } else if (mode === 'pick') {
        cardHtml = `
          <div class="cal-open-card">
            <div>
              <div class="cal-open-title">Open slot · 30 min</div>
              <div class="cal-open-sub">Pick a preferred day</div>
            </div>
            <div class="cal-day-grid">
              ${slots
                .map(
                  (s, i) => `<a class="cal-day-pill" href="${buildMailto(s)}" data-pick-day="${i}">
                    <span class="cal-day-pill-wk">${escapeHtml(s.wk)}</span>
                    <span class="cal-day-pill-num">${s.num}</span>
                  </a>`
                )
                .join('')}
            </div>
          </div>
        `;
      } else if (mode === 'requested' && requestedSlot) {
        cardHtml = `
          <button type="button" class="cal-open-card" data-open-slots title="Pick another day">
            <div class="cal-requested">
              <div>
                <div class="cal-open-title">${escapeHtml(requestedSlot.shortLabel)} requested</div>
                <div class="cal-open-sub">Harsh will reply by email</div>
              </div>
              <span class="cal-check">✓</span>
            </div>
          </button>
        `;
      }

      officeEl.innerHTML = `
        <div class="cal-head">
          <div>
            <div class="cal-day">${escapeHtml(dayName)}</div>
            <div class="cal-date">${dayNum}</div>
          </div>
          <a href="${buildMailto(requestedSlot || slots[0])}" class="tile-circle-btn" aria-label="Book via Email">${ICONS.arrowUpRight}</a>
        </div>
        <div class="cal-booked-list">
          <div class="cal-booked-item">
            <span class="cal-booked-bar"></span>
            <div style="min-width:0">
              <div class="cal-booked-title">Product Growth Call with ${escapeHtml(bookedName)}</div>
              <div class="cal-booked-sub">Booked</div>
            </div>
          </div>
          <div class="cal-booked-item">
            <span class="cal-booked-bar"></span>
            <div style="min-width:0">
              <div class="cal-booked-title">AI Automation Audit with ${escapeHtml(bookedCompany)}</div>
              <div class="cal-booked-sub">Booked</div>
            </div>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px">
          ${cardHtml}
          <div class="small" style="font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtml(person.officeHours.subtitle)}</div>
        </div>
      `;

      officeEl.querySelector('[data-open-slots]')?.addEventListener('click', (e) => {
        e.stopPropagation();
        mode = 'pick';
        renderOffice();
      });

      officeEl.querySelectorAll('[data-pick-day]').forEach((a) => {
        a.addEventListener('click', () => {
          requestedSlot = slots[Number(a.dataset.pickDay)];
          mode = 'requested';
          setTimeout(renderOffice, 80);
        });
      });
    };

    document.addEventListener('click', (e) => {
      if (mode === 'pick' && !officeEl.contains(e.target)) {
        mode = 'idle';
        renderOffice();
      }
    });

    renderOffice();
  }

  // 04. Interactive Application Dock — 2x1 (Unfolds on hover, click, or keyboard focus)
  const switcherEl = document.querySelector('[data-tile="switcher"]');
  if (switcherEl) {
    let activeId = cfg.switcherApps[0]?.id || 'linkedin';

    const renderPreviewCards = (app) =>
      app.links
        .map((l) =>
          l.url
            ? `<a class="switcher-link" href="${escapeHtml(l.url)}" target="_blank" rel="noopener">
                <span class="switcher-link-title">${escapeHtml(l.title)}</span>
                <span class="switcher-link-meta">${escapeHtml(l.meta)} ↗</span>
              </a>`
            : `<div class="switcher-link" style="opacity:.86;cursor:default">
                <span class="switcher-link-title">${escapeHtml(l.title)}</span>
                <span class="switcher-link-meta">${escapeHtml(l.meta)}</span>
              </div>`
        )
        .join('');

    const initialApp = cfg.switcherApps.find((a) => a.id === activeId) || cfg.switcherApps[0];
    switcherEl.innerHTML = `
      <div class="switcher-head">
        <div>
          <h2 class="tile-heading">Where to find me</h2>
          <div class="small" style="font-size:12px">Hover or select an app to explore.</div>
        </div>
        <span class="label" data-switcher-label>${escapeHtml(initialApp.name)}</span>
      </div>
      <div class="switcher-links" data-switcher-links>
        ${renderPreviewCards(initialApp)}
      </div>
      <div class="dock" role="tablist" aria-label="Applications">
        ${cfg.switcherApps
          .map(
            (app) => `<button type="button" role="tab" aria-selected="${app.id === activeId}" class="dock-btn ${app.id === activeId ? 'active' : ''}" data-app="${escapeHtml(app.id)}" style="background:${escapeHtml(app.color)}" aria-label="${escapeHtml(app.name)}">
              <span>${escapeHtml(app.glyph)}</span>
              <span class="dock-tooltip">${escapeHtml(app.name)}</span>
            </button>`
          )
          .join('')}
      </div>
    `;

    const linksWrap = switcherEl.querySelector('[data-switcher-links]');
    const labelEl = switcherEl.querySelector('[data-switcher-label]');
    const dockBtns = [...switcherEl.querySelectorAll('.dock-btn')];

    const activateApp = (nextId, focusBtn = false) => {
      if (nextId === activeId && !focusBtn) return;
      activeId = nextId;
      playClick();
      const app = cfg.switcherApps.find((a) => a.id === activeId) || cfg.switcherApps[0];
      if (labelEl) labelEl.textContent = app.name;
      if (linksWrap) {
        linksWrap.style.animation = 'none';
        void linksWrap.offsetWidth;
        linksWrap.style.animation = '';
        linksWrap.innerHTML = renderPreviewCards(app);
      }
      dockBtns.forEach((b) => {
        const isSel = b.dataset.app === activeId;
        b.classList.toggle('active', isSel);
        b.setAttribute('aria-selected', String(isSel));
        if (isSel && focusBtn) b.focus();
      });
    };

    dockBtns.forEach((btn, idx) => {
      btn.addEventListener('mouseenter', () => activateApp(btn.dataset.app));
      btn.addEventListener('click', () => activateApp(btn.dataset.app));
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          activateApp(dockBtns[(idx + 1) % dockBtns.length].dataset.app, true);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          activateApp(dockBtns[(idx - 1 + dockBtns.length) % dockBtns.length].dataset.app, true);
        }
      });
    });
  }

  // 05. The Product Inbox / Mail Tile — 2x1 (No artificial subscriber count)
  const mailEl = document.querySelector('[data-tile="newsletter"]');
  if (mailEl) {
    mailEl.innerHTML = `
      <div class="mail-shell">
        <div class="mail-sidebar">
          <div>
            <div class="label" style="margin-bottom:8px">${escapeHtml(cfg.newsletter.name)}</div>
            ${cfg.newsletter.categories
              .map((cat, idx) => `<div class="mail-nav-item ${idx === 0 ? 'active' : ''}" style="font-size:12px"><span>${escapeHtml(cat)}</span></div>`)
              .join('')}
          </div>
          <a class="mail-sub-btn" href="/newsletter/">Open Inbox</a>
        </div>
        <div class="mail-list">
          ${cfg.newsletter.issues
            .map(
              (issue) => `<a class="mail-row" href="${escapeHtml(issue.url || '/writing/')}">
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

  // 07. Photo Booth — 1x1
  const pbTile = document.querySelector('[data-tile="photobooth"]');
  if (pbTile) {
    pbTile.innerHTML = `
      <img class="pb-bg-img" src="/assets/projects/gosats-shopping-ai.jpg" alt="Photo Booth" loading="lazy" />
      <span class="pb-scrim" aria-hidden="true"></span>
      <div class="pb-header">${ICONS.photoboothMini}<span>Photo Booth</span></div>
      <div class="pb-footer">
        <span class="tile-circle-btn">${ICONS.arrowUpRight}</span>
        <span class="pb-selfie-pill">📸 A little break from strategy</span>
      </div>
    `;
  }

  // 08. Photos / Life Outside the Roadmap — 1x1
  const photosEl = document.querySelector('[data-tile="photos"]');
  if (photosEl && cfg.photos?.length) {
    let idx = 0;
    let exifOpen = false;
    const renderPhotos = () => {
      const p = cfg.photos[idx];
      photosEl.innerHTML = `
        <div class="photos-canvas">
          ${getPhotoScene(idx)}
          <div class="photos-top">
            <div class="photos-dots">
              ${cfg.photos.map((_, i) => `<span class="photos-dot ${i === idx ? 'active' : ''}"></span>`).join('')}
            </div>
            <div class="photos-app-badge">${ICONS.photosFlower}</div>
          </div>
          <div class="photos-footer" style="justify-content:space-between;align-items:flex-end">
            <div style="background:rgba(0,0,0,0.45);backdrop-filter:blur(8px);padding:6px 10px;border-radius:12px;font-size:12px">
              <div style="font-weight:600">${escapeHtml(p.category)}</div>
              <div style="font-size:11px;opacity:.85">Life Outside the Roadmap</div>
            </div>
            <button class="photos-info-btn" aria-label="Photo details">i</button>
          </div>
          <div class="photos-exif ${exifOpen ? 'open' : ''}">
            <div class="photos-exif-row" style="font-weight:600">${escapeHtml(p.category)}</div>
            <div class="photos-exif-row">${escapeHtml(p.caption)}</div>
            <div class="photos-exif-row" style="opacity:.75">Date: ${escapeHtml(p.date)}</div>
            <div class="photos-exif-row" style="opacity:.75">Camera: ${escapeHtml(p.camera)}</div>
          </div>
        </div>
      `;
      photosEl.querySelector('.photos-canvas')?.addEventListener('click', (e) => {
        if (e.target.closest('.photos-info-btn')) {
          e.stopPropagation();
          exifOpen = !exifOpen;
        } else if (!exifOpen) {
          idx = (idx + 1) % cfg.photos.length;
        } else {
          exifOpen = false;
        }
        renderPhotos();
      });
    };
    renderPhotos();
  }

  // 09. Personal Playlists / Spotify — 2x2
  const spotifyEl = document.querySelector('[data-tile="spotify"]');
  if (spotifyEl && cfg.playlists?.length) {
    const SPOTIFY_ART = {
      bolt: `<svg viewBox="0 0 28 28" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2L5 16h8l-2 10 12-14h-8l0-10z" fill="currentColor" fill-opacity="0.22"/></svg>`,
      prism: `<svg viewBox="0 0 28 28" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><polygon points="14,4 25,23 3,23"/><path d="M2 15l8-2M18 13l8 2" stroke-width="1.6"/></svg>`,
      vinyl: `<svg viewBox="0 0 28 28" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="14" cy="14" r="10"/><circle cx="14" cy="14" r="3"/><path d="M14 4v2M14 22v2"/></svg>`,
      wave: `<svg viewBox="0 0 28 28" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 14v0M9 9v10M14 5v18M19 9v10M24 14v0"/></svg>`
    };
    const tracks = cfg.favoriteTracks || [];
    let activeIdx = 0;
    let activeTrackIdx = 0;
    const renderSpotify = () => {
      const pl = cfg.playlists[activeIdx];
      const tr = tracks[activeTrackIdx] || { title: pl.featuredTrack || pl.title, artist: pl.artist || pl.subtitle };
      spotifyEl.style.background = `linear-gradient(180deg, ${pl.glow}36 0%, var(--tile) 62%)`;
      spotifyEl.innerHTML = `
        <div>
          <div class="spotify-top">
            <span style="display:inline-flex;align-items:center;gap:8px">${ICONS.spotify}<span>Heavy Rotation</span></span>
            <span class="spotify-eq" aria-hidden="true"><span></span><span></span><span></span><span></span></span>
          </div>
          <div class="spotify-hero">
            <div style="display:flex;align-items:center;gap:14px;min-width:0">
              <div class="spotify-cover" style="background:${pl.coverBg};color:#fff">${SPOTIFY_ART[pl.icon] || SPOTIFY_ART.vinyl}</div>
              <div style="min-width:0">
                <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:var(--muted)">Soundtrack</div>
                <div style="font-size:20px;font-weight:700;letter-spacing:-0.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtml(pl.title)}</div>
                <div style="font-size:12px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtml(pl.subtitle)}</div>
              </div>
            </div>
            <span class="spotify-play-circle" aria-hidden="true">♫</span>
          </div>
        </div>
        <div class="spotify-list">
          ${cfg.playlists
            .map(
              (item, i) => `<button class="spotify-item ${i === activeIdx ? 'active' : ''}" data-pl="${i}" type="button">
                <span class="spotify-item-art" style="background:${item.coverBg};color:#fff">${SPOTIFY_ART[item.icon] || SPOTIFY_ART.vinyl}</span>
                <span style="overflow:hidden">
                  <div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtml(item.title)}</div>
                  <div style="font-size:11px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtml(item.subtitle)}</div>
                </span>
              </button>`
            )
            .join('')}
        </div>
        ${
          tracks.length
            ? `<div class="spotify-tracks">
                ${tracks
                  .map(
                    (t, ti) => `<button class="spotify-track-pill ${ti === activeTrackIdx ? 'active' : ''}" data-tr="${ti}" type="button">
                      <span>♪ ${escapeHtml(t.title)}</span>
                    </button>`
                  )
                  .join('')}
              </div>`
            : ''
        }
        <div class="spotify-mini">
          <span class="label" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:56%">${escapeHtml(tr.title)} · ${escapeHtml(tr.artist)}</span>
          <div class="spotify-progress"><div class="spotify-progress-fill" style="width:${35 + ((activeTrackIdx * 19) % 55)}%;background:${pl.glow}"></div></div>
          <span class="label">ON REPEAT</span>
        </div>
      `;
      spotifyEl.querySelectorAll('[data-pl]').forEach((b) => {
        b.addEventListener('click', () => {
          activeIdx = Number(b.dataset.pl);
          const matchTrack = tracks.findIndex((t) => t.plIndex === activeIdx);
          if (matchTrack >= 0) activeTrackIdx = matchTrack;
          renderSpotify();
        });
      });
      spotifyEl.querySelectorAll('[data-tr]').forEach((b) => {
        b.addEventListener('click', () => {
          activeTrackIdx = Number(b.dataset.tr);
          const t = tracks[activeTrackIdx];
          if (typeof t?.plIndex === 'number') activeIdx = t.plIndex;
          renderSpotify();
        });
      });
    };
    renderSpotify();
  }

  // 10. Find My — 1x1 (City-level only: Gaya, Bihar, India)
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
            <circle r="22" fill="rgba(0,122,255,0.22)"/>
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
        findmyEl.querySelector('.findmy-route-line')?.setAttribute('d', 'M' + pts.map((p) => p.join(',')).join(' L') + ' Z');
        const avatar = findmyEl.querySelector('.findmy-avatar');
        let frame = 0;
        setInterval(() => {
          frame = (frame + 1) % pts.length;
          const [x, y] = pts[frame];
          avatar?.setAttribute('transform', `translate(${x},${y})`);
        }, 350);
      }
    } catch {
      // Ignore
    }
  }

  // 11. Contact Card — 1x1 (Let's Connect)
  const contactEl = document.querySelector('[data-tile="contact"]');
  if (contactEl) {
    contactEl.innerHTML = `
      <div>
        <div class="label">Let's Connect</div>
        <h2 class="tile-heading" style="margin-top:6px">${escapeHtml(person.name)}</h2>
        <div class="small" style="margin-top:4px;font-size:13px">${escapeHtml(person.role)}</div>
        <div class="label" style="margin-top:6px">${escapeHtml(person.location)}</div>
      </div>
      <div>
        <button class="ff-btn" data-copy-email style="width:100%;margin-bottom:10px;padding:9px 12px">${escapeHtml(person.email)} · Copy</button>
        <div class="contact-actions">
          <a class="contact-btn" href="mailto:${escapeHtml(person.email)}">${ICONS.mail}<span>Mail</span></a>
          ${
            person.socials.linkedin
              ? `<a class="contact-btn" href="${escapeHtml(person.socials.linkedin)}" target="_blank" rel="noopener" title="New LinkedIn — my OG account got hacked and is probably endorsing bots for 'Synergy' now">${ICONS.linkedin}<span>LinkedIn</span></a>`
              : `<span class="contact-btn" style="opacity:.48;cursor:default" title="Profile URL pending">${ICONS.linkedin}<span>Pending</span></span>`
          }
          ${
            person.socials.x
              ? `<a class="contact-btn" href="${escapeHtml(person.socials.x)}" target="_blank" rel="noopener">${ICONS.x}<span>X</span></a>`
              : `<span class="contact-btn" style="opacity:.48;cursor:default" title="Profile URL pending">${ICONS.x}<span>Pending</span></span>`
          }
          <a class="contact-btn" href="/assets/contact.vcf" download="harsh-raj.vcf">${ICONS.download}<span>vCard</span></a>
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

  // 12. Featured Project / App Store — 2x2
  const featEl = document.querySelector('[data-tile="featured"]');
  if (featEl) {
    const fp = cfg.featuredProject;
    featEl.innerHTML = `
      <div style="padding:28px;display:flex;flex-direction:column;gap:14px">
        <span class="label" style="color:rgba(255,255,255,0.78)">${escapeHtml(fp.badge)}</span>
        <h2 style="margin:0;font-size:30px;letter-spacing:-0.02em">${escapeHtml(fp.title)}</h2>
        <div style="display:flex;flex-wrap:wrap;gap:8px">
          ${fp.metrics.map((m) => `<span style="padding:5px 10px;border-radius:999px;background:rgba(255,255,255,0.14);font-size:12px;font-weight:600">${escapeHtml(m)}</span>`).join('')}
        </div>
      </div>
      <div class="featured-banner">
        <div style="font-size:13px;color:rgba(255,255,255,0.88)">${escapeHtml(fp.subtitle)}</div>
        <a class="featured-get" href="${escapeHtml(fp.url)}">${escapeHtml(fp.cta)}</a>
      </div>
    `;
  }

  // 13. Bookshelf — 2x1
  const booksEl = document.querySelector('[data-tile="books"]');
  if (booksEl) {
    const books = cfg.books || [];
    booksEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div>
          <span class="label">Bookshelf</span>
          <h2 class="tile-heading" style="margin-top:4px">On My Bookshelf</h2>
        </div>
        <a class="ff-btn" href="/books/">Open Shelf →</a>
      </div>
      <div class="bookshelf-row">
        ${books
          .map(
            (b) => `<a class="book-thumb" href="/books/#${escapeHtml(b.slug)}" title="${escapeHtml(b.title)} — ${escapeHtml(b.author)}">
              <div class="book-thumb-cover">
                <img src="${escapeHtml(b.cover)}" alt="${escapeHtml(b.title)} by ${escapeHtml(b.author)}" loading="lazy" />
              </div>
              <span class="book-thumb-title">${escapeHtml(b.title)}</span>
              <span class="book-thumb-author">${escapeHtml(b.author)}</span>
            </a>`
          )
          .join('')}
      </div>
    `;
  }

  // 15. Live Activity / Telemetry — 1x1
  const statsEl = document.querySelector('[data-tile="stats"]');
  if (statsEl) {
    const loadStats = async () => {
      try {
        const data = await (await fetch('/api/stats')).json();
        const rows = [
          { label: 'Total Visitors', val: data.total?.now ?? data.week.now, series: data.week.series },
          { label: 'Visitors Today', val: data.today.now, series: data.today.series },
          { label: 'Countries Reached', val: data.countries.now, series: data.countries.series },
          { label: 'Visits This Week', val: data.week.now, series: data.week.series },
        ];
        statsEl.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span class="label">Live Activity</span>
            <a href="/activity/" style="font-size:12px;color:var(--sys-blue);font-weight:600">Globe ↗</a>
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

  // 16. macOS Top-Right Sliding Message Popup (appears after scrolling a bit)
  const toast = document.querySelector('.imessage-toast');
  if (toast) {
    toast.querySelector('[data-close-toast]')?.addEventListener('click', () => {
      toast.classList.remove('open');
    });
    if (!sessionStorage.getItem('imessage-seen')) {
      let triggered = false;
      const onScroll = () => {
        if (triggered || window.scrollY < 200) return;
        triggered = true;
        window.removeEventListener('scroll', onScroll);
        setTimeout(() => {
          sessionStorage.setItem('imessage-seen', '1');
          toast.classList.add('open');
          playChime(659.25, 987.77);
        }, 450);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
    }
  }
}
