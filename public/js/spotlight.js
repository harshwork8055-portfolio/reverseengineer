import { escapeHtml } from './utils.js';
import { toggleTheme, getTheme } from './theme.js';
import { toggleGlass, isGlassOn } from './glass.js';
import { playChime } from './audio.js';

let searchIndex = null;
let selectedIdx = 0;

async function getSearchIndex() {
  if (searchIndex) return searchIndex;
  try {
    const res = await fetch('/search.json');
    searchIndex = await res.json();
  } catch {
    searchIndex = [];
  }
  return searchIndex;
}

function evalMath(q) {
  if (!/^[0-9+\-*/().\s]{3,40}$/.test(q) || !/[+\-*/]/.test(q)) return null;
  try {
    const val = Function(`"use strict"; return (${q});`)();
    if (typeof val === 'number' && Number.isFinite(val)) return val;
  } catch {
    return null;
  }
  return null;
}

export function initSpotlight() {
  const backdrop = document.createElement('div');
  backdrop.className = 'spotlight-backdrop';
  backdrop.innerHTML = `
    <div class="spotlight-panel" role="dialog" aria-modal="true" aria-label="Spotlight Search">
      <div class="spotlight-input-row">
        <span style="font-size:18px;opacity:.7">🔍</span>
        <input class="spotlight-input" type="text" placeholder="Search pages, writing, projects, or actions…" autocomplete="off" />
        <span class="spotlight-kbd">ESC</span>
      </div>
      <div class="spotlight-results"></div>
    </div>
  `;
  document.body.appendChild(backdrop);

  const input = backdrop.querySelector('.spotlight-input');
  const resultsEl = backdrop.querySelector('.spotlight-results');

  const actions = [
    {
      g: 'Actions',
      t: () => (getTheme() === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'),
      s: 'Theme',
      run: () => toggleTheme(),
    },
    {
      g: 'Actions',
      t: () => (isGlassOn() ? 'Turn off Liquid Glass' : 'Turn on Liquid Glass'),
      s: 'Appearance',
      run: () => toggleGlass(),
    },
    {
      g: 'Actions',
      t: () => 'Edit Bento Layout',
      s: 'Rearrange tiles',
      run: () => {
        if (window.location.pathname !== '/') {
          window.location.href = '/?edit=1';
        } else {
          document.querySelector('.ra-btn')?.click();
        }
      },
    },
  ];

  let currentItems = [];

  const render = async (query) => {
    const q = query.trim().toLowerCase();
    const idx = await getSearchIndex();
    currentItems = [];

    const mathVal = evalMath(query.trim());
    if (mathVal !== null) {
      currentItems.push({ g: 'Calculator', t: `= ${mathVal}`, s: query.trim(), run: () => navigator.clipboard?.writeText(String(mathVal)) });
    }

    for (const act of actions) {
      const label = act.t();
      if (!q || label.toLowerCase().includes(q) || act.s.toLowerCase().includes(q)) {
        currentItems.push({ g: act.g, t: label, s: act.s, run: act.run });
      }
    }

    const matched = q
      ? idx.filter((item) => `${item.t} ${item.s} ${item.w} ${item.g}`.toLowerCase().includes(q)).slice(0, 12)
      : idx.slice(0, 7);

    for (const m of matched) {
      currentItems.push({
        g: m.g,
        t: m.t,
        s: m.s,
        run: () => {
          window.location.href = m.u;
        },
      });
    }

    if (!currentItems.length) {
      resultsEl.innerHTML = `<div class="spotlight-empty">No results for "${escapeHtml(query)}"</div>`;
      return;
    }

    selectedIdx = 0;
    let lastGroup = '';
    resultsEl.innerHTML = currentItems
      .map((item, i) => {
        const groupHtml = item.g !== lastGroup ? `<div class="spotlight-group-label">${escapeHtml(item.g)}</div>` : '';
        lastGroup = item.g;
        return `${groupHtml}<button class="spotlight-item" data-idx="${i}" aria-selected="${i === 0}">
          <span class="spotlight-title">${escapeHtml(item.t)}</span>
          <span class="spotlight-sub">${escapeHtml(item.s)}</span>
        </button>`;
      })
      .join('');

    resultsEl.querySelectorAll('.spotlight-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idxNum = Number(btn.dataset.idx);
        close();
        currentItems[idxNum]?.run();
      });
    });
  };

  const open = () => {
    backdrop.classList.add('open');
    playChime(523.25, 783.99);
    input.value = '';
    render('');
    setTimeout(() => input.focus(), 20);
  };

  const close = () => {
    backdrop.classList.remove('open');
  };

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  input.addEventListener('input', () => render(input.value));

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      selectedIdx = Math.min(selectedIdx + 1, currentItems.length - 1);
      updateSelection();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      selectedIdx = Math.max(selectedIdx - 1, 0);
      updateSelection();
    } else if (e.key === 'Enter' && currentItems[selectedIdx]) {
      e.preventDefault();
      close();
      currentItems[selectedIdx].run();
    }
  });

  function updateSelection() {
    resultsEl.querySelectorAll('.spotlight-item').forEach((el, i) => {
      el.setAttribute('aria-selected', String(i === selectedIdx));
      if (i === selectedIdx) el.scrollIntoView({ block: 'nearest' });
    });
  }

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      backdrop.classList.contains('open') ? close() : open();
    } else if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
      e.preventDefault();
      open();
    }
  });

  document.querySelectorAll('[data-open-spotlight]').forEach((el) => {
    el.addEventListener('click', open);
  });
}
