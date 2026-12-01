import { readJSON, writeJSON, removeStorage } from './utils.js';

const ORDER_KEY = 'tile-order';

export function initRearrange() {
  const grid = document.querySelector('.grid');
  const editBtn = document.querySelector('.ra-btn');
  const bar = document.querySelector('.ra-bar');
  if (!grid || !editBtn || !bar) return;

  const defaultOrder = [...grid.children].map((el) => el.dataset.tile);

  const applyOrder = (order) => {
    if (!Array.isArray(order)) return;
    const map = new Map([...grid.children].map((el) => [el.dataset.tile, el]));
    for (const id of order) {
      const el = map.get(id);
      if (el) grid.appendChild(el);
    }
  };

  const saved = readJSON(ORDER_KEY);
  if (saved) applyOrder(saved);

  let editing = false;
  let dragged = null;

  const setEditing = (on) => {
    editing = on;
    grid.classList.toggle('rearranging', on);
    bar.classList.toggle('open', on);
    editBtn.style.display = on ? 'none' : 'inline-flex';
    [...grid.children].forEach((tile) => {
      tile.draggable = on;
    });
  };

  editBtn.addEventListener('click', () => setEditing(true));
  bar.querySelector('[data-ra-done]')?.addEventListener('click', () => {
    writeJSON(
      ORDER_KEY,
      [...grid.children].map((el) => el.dataset.tile)
    );
    setEditing(false);
  });
  bar.querySelector('[data-ra-reset]')?.addEventListener('click', () => {
    removeStorage(ORDER_KEY);
    applyOrder(defaultOrder);
  });

  grid.addEventListener('dragstart', (e) => {
    if (!editing) return;
    dragged = e.target.closest('.tile');
    dragged?.classList.add('dragging');
  });

  grid.addEventListener('dragover', (e) => {
    if (!editing || !dragged) return;
    e.preventDefault();
    const target = e.target.closest('.tile');
    if (target && target !== dragged) {
      const rect = target.getBoundingClientRect();
      const after = e.clientY > rect.top + rect.height / 2 || e.clientX > rect.left + rect.width / 2;
      grid.insertBefore(dragged, after ? target.nextSibling : target);
    }
  });

  grid.addEventListener('dragend', () => {
    dragged?.classList.remove('dragging');
    dragged = null;
  });

  if (new URLSearchParams(window.location.search).get('edit') === '1') {
    setEditing(true);
  }
}
