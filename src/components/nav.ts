import type Lenis from 'lenis';
import type { SiteContent } from '../content/site';
import { qs, qsa } from '../utils/dom';

export interface NavContext {
  lenis: Lenis | null;
  content: SiteContent;
}

let cleanupFn: (() => void) | null = null;

export function init(ctx: NavContext): void {
  destroy();

  const toggle = qs<HTMLButtonElement>('[data-mount="nav-toggle"]');
  const mobileMenu = qs<HTMLElement>('[data-mount="mobile-menu"]');
  const mainEl = qs<HTMLElement>('main');
  const footerEl = qs<HTMLElement>('footer');
  let isOpen = false;

  const setMenuOpen = (open: boolean, returnFocus = false): void => {
    if (!toggle || !mobileMenu) return;
    isOpen = open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open
      ? ctx.content.nav.menuClose
      : ctx.content.nav.menuOpen;
    mobileMenu.hidden = !open;
    mobileMenu.classList.toggle('is-open', open);

    if (mainEl) mainEl.inert = open;
    if (footerEl) footerEl.inert = open;

    if (open) {
      ctx.lenis?.stop();
      const firstLink = qs<HTMLAnchorElement>('a', mobileMenu);
      firstLink?.focus();
    } else {
      ctx.lenis?.start();
      if (returnFocus) {
        toggle.focus();
      }
    }
  };

  const onToggleClick = (): void => {
    setMenuOpen(!isOpen);
  };

  const onKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Escape' && isOpen) {
      setMenuOpen(false, true);
    }
  };

  const mobileLinks = mobileMenu ? qsa<HTMLAnchorElement>('a', mobileMenu) : [];
  const onMobileLinkClick = (): void => {
    if (isOpen) {
      setMenuOpen(false);
    }
  };

  toggle?.addEventListener('click', onToggleClick);
  window.addEventListener('keydown', onKeyDown);
  mobileLinks.forEach((link) => {
    link.addEventListener('click', onMobileLinkClick);
  });

  cleanupFn = () => {
    toggle?.removeEventListener('click', onToggleClick);
    window.removeEventListener('keydown', onKeyDown);
    mobileLinks.forEach((link) => {
      link.removeEventListener('click', onMobileLinkClick);
    });
    if (isOpen) {
      setMenuOpen(false);
    }
  };
}

export function destroy(): void {
  cleanupFn?.();
  cleanupFn = null;
}
