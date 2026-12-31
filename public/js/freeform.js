import { loadConfig, escapeHtml, readJSON, writeJSON, removeStorage } from './utils.js';

const SAVE_KEY = 'freeform-board-v5';
const PAPERS = ['yellow', 'green', 'blue', 'pink', 'purple', 'orange'];
const ORG_COLORS = {
  'Spring Money': '#007aff',
  GoSats: '#ff9500',
  HelioAI: '#af52de',
  'HCL GUVI': '#2fd08a',
  ProjectSet: '#2563eb',
};
const ORG_LOGOS = {
  'Spring Money': '/assets/logos/springmoney.png',
  GoSats: '/assets/logos/gosats.png',
  HelioAI: '/assets/logos/yourlio.png',
  'HCL GUVI': '/assets/logos/guvi.png',
  ProjectSet: '/assets/logos/projectset.png',
};

const FF_ICONS = {
  sticky: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/><path d="M15 3v6h6"/></svg>`,
  shape: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="3" width="11" height="11" rx="2"/><circle cx="15.5" cy="15.5" r="5.5"/></svg>`,
  text: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 16l4-8 4 8M9.5 13.5h5"/></svg>`,
  card: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15-5-5L5 20"/></svg>`,
  pen: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/></svg>`,
  undo: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11"/></svg>`,
  redo: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M15 14l5-5-5-5"/><path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5v0A5.5 5.5 0 0 0 9.5 20H13"/></svg>`,
  reset: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`,
  expand: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>`,
};

function defaultNodes(cfg) {
  return structuredClone(cfg.careerTimeline);
}

export async function initFreeform() {
  const tile = document.querySelector('[data-tile="freeform"]');
  if (!tile) return;

  const cfg = await loadConfig();
  const saved = readJSON(SAVE_KEY, null);
  let state = saved || { nodes: defaultNodes(cfg), strokes: [] };
  let undoStack = [];
  let redoStack = [];
  let expanded = false;
  let penMode = false;
  let selectedId = null;
  let pan = { x: 0, y: 0 };
  let zoom = 0.72;

  const spotifyTile = document.querySelector('[data-tile="spotify"]');
  const save = () => writeJSON(SAVE_KEY, state);

  const pushHistory = () => {
    undoStack.push(structuredClone(state));
    redoStack = [];
  };

  const renderStrokes = (canvas) => {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#2fd08a';
    for (const stroke of state.strokes) {
      if (stroke.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(stroke[0][0], stroke[0][1]);
      for (let i = 1; i < stroke.length; i++) {
        ctx.lineTo(stroke[i][0], stroke[i][1]);
      }
      ctx.stroke();
    }
  };

  const render = () => {
    tile.classList.toggle('expanded', expanded);
    spotifyTile?.classList.toggle('compact', expanded);

    tile.innerHTML = `
      <div class="ff-shell">
        <div class="ff-toolbar">
          <div class="ff-lights" aria-hidden="true">
            <span class="ff-light" style="background:#ff5f57"></span>
            <span class="ff-light" style="background:#febc2e"></span>
            <span class="ff-light" style="background:#28c840"></span>
          </div>
          <div class="ff-tools">
            <button class="ff-icon-btn" data-add="sticky" title="Add Sticky Note">${FF_ICONS.sticky}</button>
            <button class="ff-icon-btn" data-add="shape" title="Add Shape">${FF_ICONS.shape}</button>
            <button class="ff-icon-btn" data-add="text" title="Add Text">${FF_ICONS.text}</button>
            <button class="ff-icon-btn" data-add="card" title="Add Milestone Card">${FF_ICONS.card}</button>
            <button class="ff-icon-btn ${penMode ? 'active' : ''}" data-pen title="Draw with Pen">${FF_ICONS.pen}</button>
          </div>
          <div class="ff-tools">
            <button class="ff-icon-btn" data-undo title="Undo" ${undoStack.length ? '' : 'disabled'}>${FF_ICONS.undo}</button>
            <button class="ff-icon-btn" data-redo title="Redo" ${redoStack.length ? '' : 'disabled'}>${FF_ICONS.redo}</button>
            <button class="ff-icon-btn" data-reset title="Reset Board">${FF_ICONS.reset}</button>
            <button class="ff-icon-btn ${expanded ? 'active' : ''}" data-expand title="${expanded ? 'Shrink' : 'Expand'}">${FF_ICONS.expand}</button>
          </div>
        </div>
        <div class="ff-canvas ${penMode ? 'drawing' : ''}">
          <div class="ff-board" style="transform:translate(${pan.x}px, ${pan.y}px) scale(${zoom})">
            <div class="ff-timeline">
              <div class="ff-track-bars">
                <span class="ff-track-pill" style="background:#007aff;width:196px">Spring Money · PM Intern</span>
                <span class="ff-track-pill" style="background:#ff9500;width:196px">GoSats · PM Intern</span>
                <span class="ff-track-pill" style="background:#af52de;width:196px">HelioAI · APM Trainee</span>
                <span class="ff-track-pill" style="background:#1c7c54;width:210px">HCL GUVI · Associate PM</span>
                <span class="ff-track-pill" style="background:#2563eb;width:210px">ProjectSet · AI Product Builder</span>
              </div>
              <div class="ff-track-line">
                <div class="ff-year-dot"><span>2024</span></div>
                <div class="ff-year-dot"><span>2025</span></div>
                <div class="ff-year-dot"><span>2026</span></div>
                <div class="ff-year-dot"><span>Now</span></div>
              </div>
            </div>
            ${state.nodes
              .map((n) => {
                const selClass = n.id === selectedId ? 'selected' : '';
                const delBtn = `<button class="ff-node-del" data-del="${escapeHtml(n.id)}" title="Delete">×</button>`;
                if (n.type === 'sticky') {
                  return `<div class="ff-node ff-sticky ${selClass}" data-id="${escapeHtml(n.id)}" data-paper="${escapeHtml(n.paper || 'yellow')}" style="left:${n.x}px;top:${n.y}px">${delBtn}<span>${escapeHtml(n.text)}</span></div>`;
                }
                if (n.type === 'shape') {
                  return `<div class="ff-node ff-shape ${selClass}" data-id="${escapeHtml(n.id)}" style="left:${n.x}px;top:${n.y}px">${delBtn}<span>${escapeHtml(n.text)}</span></div>`;
                }
                if (n.type === 'text') {
                  return `<div class="ff-node ff-text-node ${selClass}" data-id="${escapeHtml(n.id)}" style="left:${n.x}px;top:${n.y}px">${delBtn}<span>${escapeHtml(n.text)}</span></div>`;
                }
                const bg = ORG_COLORS[n.org] || '#007aff';
                const logo = ORG_LOGOS[n.org];
                const initials = (n.org || 'HR').slice(0, 2).toUpperCase();
                const badgeStyle = logo ? `background:#ffffff;padding:${n.org === 'ProjectSet' ? '3px' : '0'}` : `background:${bg}`;
                const badgeInner = logo
                  ? `<img src="${escapeHtml(logo)}" alt="${escapeHtml(n.org)}" style="width:100%;height:100%;object-fit:${n.org === 'ProjectSet' ? 'contain' : 'cover'};border-radius:inherit;display:block" />`
                  : escapeHtml(initials);
                return `<div class="ff-node ff-card ${selClass}" data-id="${escapeHtml(n.id)}" style="left:${n.x}px;top:${n.y}px">
                  ${delBtn}
                  <div class="ff-card-top">
                    <span class="ff-card-badge" style="${badgeStyle};overflow:hidden">${badgeInner}</span>
                    <div>
                      <div class="ff-card-title">${escapeHtml(n.title)}</div>
                      <div class="ff-card-org">${escapeHtml(n.org)}</div>
                    </div>
                  </div>
                  <div class="ff-card-year">${escapeHtml(n.year)}</div>
                </div>`;
              })
              .join('')}
            <canvas class="ff-draw-layer" width="960" height="440"></canvas>
          </div>
          <div class="ff-zoom-bar">
            <button class="ff-zoom-btn" data-zoom="-" title="Zoom out">−</button>
            <span style="min-width:34px;text-align:center">${Math.round(zoom * 100)}%</span>
            <button class="ff-zoom-btn" data-zoom="+" title="Zoom in">+</button>
            <button class="ff-zoom-btn" data-zoom="fit" title="Fit board">⛶</button>
          </div>
        </div>
      </div>
    `;

    const canvasEl = tile.querySelector('.ff-canvas');
    const boardEl = tile.querySelector('.ff-board');
    const drawLayer = tile.querySelector('.ff-draw-layer');
    renderStrokes(drawLayer);

    tile.querySelector('[data-expand]')?.addEventListener('click', () => {
      expanded = !expanded;
      zoom = expanded ? 0.76 : 0.72;
      render();
    });

    tile.querySelector('[data-pen]')?.addEventListener('click', () => {
      penMode = !penMode;
      render();
    });

    tile.querySelectorAll('[data-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const kind = btn.dataset.add;
        const text = window.prompt(`New ${kind} text:`, kind === 'card' ? 'New Milestone' : 'New note ✨');
        if (!text) return;
        pushHistory();
        const x = 60 + Math.round(Math.random() * 240);
        const y = 60 + Math.round(Math.random() * 140);
        if (kind === 'card') {
          state.nodes.push({ id: 'n-' + Date.now(), type: 'card', x, y, title: text, org: 'Independent', year: '2026' });
        } else {
          state.nodes.push({
            id: 'n-' + Date.now(),
            type: kind,
            x,
            y,
            text,
            paper: PAPERS[Math.floor(Math.random() * PAPERS.length)],
          });
        }
        save();
        render();
      });
    });

    tile.querySelector('[data-undo]')?.addEventListener('click', () => {
      if (!undoStack.length) return;
      redoStack.push(structuredClone(state));
      state = undoStack.pop();
      save();
      render();
    });

    tile.querySelector('[data-redo]')?.addEventListener('click', () => {
      if (!redoStack.length) return;
      undoStack.push(structuredClone(state));
      state = redoStack.pop();
      save();
      render();
    });

    tile.querySelector('[data-reset]')?.addEventListener('click', () => {
      pushHistory();
      removeStorage(SAVE_KEY);
      state = { nodes: defaultNodes(cfg), strokes: [] };
      pan = { x: 0, y: 0 };
      zoom = expanded ? 0.88 : 0.72;
      selectedId = null;
      penMode = false;
      render();
    });

    tile.querySelectorAll('[data-zoom]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const z = btn.dataset.zoom;
        if (z === '+') zoom = Math.min(1.4, Number((zoom + 0.1).toFixed(2)));
        else if (z === '-') zoom = Math.max(0.5, Number((zoom - 0.1).toFixed(2)));
        else {
          pan = { x: 0, y: 0 };
          zoom = expanded ? 0.88 : 0.72;
        }
        render();
      });
    });

    tile.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        pushHistory();
        state.nodes = state.nodes.filter((n) => n.id !== btn.dataset.del);
        selectedId = null;
        save();
        render();
      });
    });

    // Node dragging & selection
    tile.querySelectorAll('.ff-node').forEach((el) => {
      el.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        const node = state.nodes.find((n) => n.id === el.dataset.id);
        if (!node || node.type === 'card') return;
        const next = window.prompt('Edit text:', node.text);
        if (next !== null && next.trim()) {
          pushHistory();
          node.text = next.trim();
          save();
          render();
        }
      });

      el.addEventListener('pointerdown', (e) => {
        if (penMode || e.target.closest('[data-del]')) return;
        e.stopPropagation();
        const id = el.dataset.id;
        selectedId = id;
        tile.querySelectorAll('.ff-node').forEach((n) => n.classList.toggle('selected', n.dataset.id === id));

        const node = state.nodes.find((n) => n.id === id);
        if (!node) return;
        let moved = false;
        const startX = e.clientX;
        const startY = e.clientY;
        const origX = node.x;
        const origY = node.y;

        const onMove = (ev) => {
          if (!moved && (Math.abs(ev.clientX - startX) > 3 || Math.abs(ev.clientY - startY) > 3)) {
            moved = true;
            pushHistory();
          }
          if (!moved) return;
          node.x = Math.max(0, origX + (ev.clientX - startX) / zoom);
          node.y = Math.max(0, origY + (ev.clientY - startY) / zoom);
          el.style.left = `${node.x}px`;
          el.style.top = `${node.y}px`;
        };
        const onUp = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          if (moved) save();
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      });
    });

    // Canvas panning or pen drawing
    canvasEl?.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.ff-zoom-bar')) return;
      if (penMode) {
        pushHistory();
        const rect = boardEl.getBoundingClientRect();
        const pt = [(e.clientX - rect.left) / zoom, (e.clientY - rect.top) / zoom];
        const stroke = [pt];
        state.strokes.push(stroke);
        const onDraw = (ev) => {
          stroke.push([(ev.clientX - rect.left) / zoom, (ev.clientY - rect.top) / zoom]);
          renderStrokes(drawLayer);
        };
        const onEnd = () => {
          window.removeEventListener('pointermove', onDraw);
          window.removeEventListener('pointerup', onEnd);
          save();
        };
        window.addEventListener('pointermove', onDraw);
        window.addEventListener('pointerup', onEnd);
        return;
      }

      if (selectedId) {
        selectedId = null;
        tile.querySelectorAll('.ff-node').forEach((n) => n.classList.remove('selected'));
      }
      canvasEl.classList.add('panning');
      const startX = e.clientX;
      const startY = e.clientY;
      const origPanX = pan.x;
      const origPanY = pan.y;

      const onPan = (ev) => {
        pan.x = origPanX + (ev.clientX - startX);
        pan.y = origPanY + (ev.clientY - startY);
        boardEl.style.transform = `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`;
      };
      const onEndPan = () => {
        canvasEl.classList.remove('panning');
        window.removeEventListener('pointermove', onPan);
        window.removeEventListener('pointerup', onEndPan);
      };
      window.addEventListener('pointermove', onPan);
      window.addEventListener('pointerup', onEndPan);
    });
  };

  render();
}
