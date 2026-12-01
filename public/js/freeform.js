import { loadConfig, escapeHtml, readJSON, writeJSON, removeStorage } from './utils.js';

const SAVE_KEY = 'freeform-nodes-v1';
const PAPERS = ['yellow', 'green', 'blue', 'pink', 'purple', 'orange'];

export async function initFreeform() {
  const tile = document.querySelector('[data-tile="freeform"]');
  if (!tile) return;

  const cfg = await loadConfig();
  let nodes = readJSON(SAVE_KEY, null) || structuredClone(cfg.careerTimeline);
  let history = [];
  let expanded = false;

  const spotifyTile = document.querySelector('[data-tile="spotify"]');

  const save = () => writeJSON(SAVE_KEY, nodes);

  const render = () => {
    tile.classList.toggle('expanded', expanded);
    spotifyTile?.classList.toggle('compact', expanded);

    tile.innerHTML = `
      <div class="ff-shell">
        <div class="ff-toolbar">
          <div style="display:flex;align-items:center;gap:8px">
            <strong style="font-size:14px">The Journey So Far</strong>
          </div>
          <div class="ff-tools">
            <button class="ff-btn" data-add-sticky>+ Sticky</button>
            <button class="ff-btn" data-undo>Undo</button>
            <button class="ff-btn" data-reset>Reset</button>
            <button class="ff-btn" data-expand>${expanded ? 'Shrink' : 'Expand'}</button>
          </div>
        </div>
        <div class="ff-canvas">
          <div class="ff-board">
            ${nodes
              .map((n) =>
                n.type === 'sticky'
                  ? `<div class="ff-node ff-sticky" data-id="${escapeHtml(n.id)}" data-paper="${escapeHtml(n.paper || 'yellow')}" style="left:${n.x}px;top:${n.y}px">${escapeHtml(n.text)}</div>`
                  : `<div class="ff-node ff-card" data-id="${escapeHtml(n.id)}" style="left:${n.x}px;top:${n.y}px">
                       <div class="ff-card-year">${escapeHtml(n.year)}</div>
                       <div class="ff-card-title">${escapeHtml(n.title)}</div>
                       <div class="ff-card-org">${escapeHtml(n.org)}</div>
                     </div>`
              )
              .join('')}
          </div>
          <div class="ff-zoom">100%</div>
        </div>
      </div>
    `;

    tile.querySelector('[data-expand]')?.addEventListener('click', () => {
      expanded = !expanded;
      render();
    });

    tile.querySelector('[data-add-sticky]')?.addEventListener('click', () => {
      const text = window.prompt('Sticky note text:', 'New milestone ✨');
      if (!text) return;
      history.push(structuredClone(nodes));
      nodes.push({
        id: 's-' + Date.now(),
        type: 'sticky',
        x: 40 + Math.round(Math.random() * 180),
        y: 40 + Math.round(Math.random() * 100),
        text,
        paper: PAPERS[Math.floor(Math.random() * PAPERS.length)],
      });
      save();
      render();
    });

    tile.querySelector('[data-undo]')?.addEventListener('click', () => {
      if (!history.length) return;
      nodes = history.pop();
      save();
      render();
    });

    tile.querySelector('[data-reset]')?.addEventListener('click', () => {
      history.push(structuredClone(nodes));
      removeStorage(SAVE_KEY);
      nodes = structuredClone(cfg.careerTimeline);
      render();
    });

    // Pointer drag for nodes
    tile.querySelectorAll('.ff-node').forEach((el) => {
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        const id = el.dataset.id;
        const node = nodes.find((n) => n.id === id);
        if (!node) return;
        history.push(structuredClone(nodes));
        const startX = e.clientX;
        const startY = e.clientY;
        const origX = node.x;
        const origY = node.y;

        const onMove = (ev) => {
          node.x = Math.max(4, origX + (ev.clientX - startX));
          node.y = Math.max(4, origY + (ev.clientY - startY));
          el.style.left = `${node.x}px`;
          el.style.top = `${node.y}px`;
        };
        const onUp = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          save();
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      });
    });
  };

  render();
}
