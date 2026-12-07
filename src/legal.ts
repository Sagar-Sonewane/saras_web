import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';

import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components.css';

// Handle non-animated footer interactions on legal subpages
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const topBtn = document.querySelector<HTMLButtonElement>(
  '[data-action="back-to-top"]',
);
topBtn?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
});

document
  .querySelectorAll<HTMLAnchorElement>('a[data-placeholder="true"]')
  .forEach((link) => {
    link.addEventListener('click', (e) => e.preventDefault());
  });
