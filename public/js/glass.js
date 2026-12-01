import { readStorage, writeStorage, removeStorage } from './utils.js';

export function isGlassOn() {
  return document.documentElement.getAttribute('data-glass') === 'on';
}

export function setGlass(on) {
  if (on) {
    document.documentElement.setAttribute('data-glass', 'on');
    writeStorage('glass', 'on');
  } else {
    document.documentElement.removeAttribute('data-glass');
    removeStorage('glass');
  }
}

export function toggleGlass() {
  setGlass(!isGlassOn());
}

export function initGlass() {
  if (readStorage('glass') === 'on') {
    document.documentElement.setAttribute('data-glass', 'on');
  }
}
