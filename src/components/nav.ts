import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type Lenis from 'lenis';
import type { SiteContent } from '../content/site';
import { qs, qsa } from '../utils/dom';

gsap.registerPlugin(ScrollTrigger);

export interface NavContext {
  lenis: Lenis | null;
  content: SiteContent;
}

let cleanupFn: (() => void) | null = null;

export function init(ctx: NavContext): void {
  destroy();

  const header = qs<HTMLElement>('[data-mount="site-header"]');
  const toggle = qs<HTMLButtonElement>('[data-mount="nav-toggle"]');
  const mobileMenu = qs<HTMLElement>('[data-mount="mobile-menu"]');
  if (!header) return;

  const triggers: ScrollTrigger[] = [];

  // Switch nav theme to match the underlying section surface
  const surfaces = qsa<HTMLElement>('main > section[data-surface]');
  surfaces.forEach((section) => {
    const theme = section.dataset.surface;
    if (!theme) return;

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top 40px',
      end: 'bottom 40px',
      onEnter: () => {
        header.dataset.theme = theme;
      },
      onEnterBack: () => {
        header.dataset.theme = theme;
      },
    });
    triggers.push(trigger);
  });

  const hero = qs<HTMLElement>('#hero');
  if (hero) {
    const scrollStateTrigger = ScrollTrigger.create({
      trigger: hero,
      start: 'top -24px',
      onEnter: () => header.classList.add('is-scrolled'),
      onLeaveBack: () => header.classList.remove('is-scrolled'),
    });
    triggers.push(scrollStateTrigger);
  }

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
    triggers.forEach((t) => t.kill());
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
