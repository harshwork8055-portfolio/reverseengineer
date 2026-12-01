import { readStorage, writeStorage } from './utils.js';

const SUN_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"/></svg>`;
const MOON_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;

export function getTheme() {
  return document.documentElement.getAttribute('data-theme') || 'dark';
}

export function setTheme(next) {
  const apply = () => {
    document.documentElement.setAttribute('data-theme', next);
    writeStorage('theme', next);
    const btn = document.querySelector('.theme-toggle');
    if (btn) {
      btn.innerHTML = next === 'dark' ? SUN_SVG : MOON_SVG;
      btn.setAttribute('aria-label', next === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }
    window.dispatchEvent(new CustomEvent('themechange', { detail: { theme: next } }));
  };

  if (document.startViewTransition) {
    document.startViewTransition(apply);
  } else {
    apply();
  }
}

export function toggleTheme() {
  setTheme(getTheme() === 'dark' ? 'light' : 'dark');
}

export function initTheme() {
  const saved = readStorage('theme', 'dark');
  document.documentElement.setAttribute('data-theme', saved);

  const btn = document.querySelector('.theme-toggle');
  if (btn) {
    btn.innerHTML = saved === 'dark' ? SUN_SVG : MOON_SVG;
    btn.addEventListener('click', toggleTheme);
  }

  // Mobile relocation of theme toggle into floating pill nav
  const nav = document.querySelector('.nav');
  const mq = window.matchMedia('(max-width: 640px)');
  const relocate = () => {
    if (!btn || !nav) return;
    if (mq.matches) {
      if (!nav.contains(btn)) nav.prepend(btn);
    } else if (btn.parentElement === nav) {
      document.body.prepend(btn);
    }
  };
  relocate();
  mq.addEventListener('change', relocate);
}
