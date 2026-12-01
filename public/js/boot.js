import { initTheme } from './theme.js';
import { initGlass } from './glass.js';
import { initGlobalSounds } from './audio.js';
import { initNavBadge } from './nav-badge.js';
import { initSpotlight } from './spotlight.js';
import { initHome } from './home.js';
import { initFreeform } from './freeform.js';
import { initPhotoBooth } from './photobooth.js';
import { initRearrange } from './rearrange.js';
import { initAbout, initWriting, initArticle, initProjects, initNewsletterPage, initBooks, initActivity } from './subpages.js';

initGlass();
initTheme();
initGlobalSounds();
initNavBadge();
initSpotlight();

const page = document.body.dataset.page;
if (page === 'home') {
  initHome();
  initFreeform();
  initPhotoBooth();
  initRearrange();
} else if (page === 'about') {
  initAbout();
} else if (page === 'writing') {
  initWriting();
} else if (page === 'article') {
  initArticle();
} else if (page === 'projects') {
  initProjects();
} else if (page === 'newsletter') {
  initNewsletterPage();
} else if (page === 'books') {
  initBooks();
} else if (page === 'activity') {
  initActivity();
}
