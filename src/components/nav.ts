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
let activeCtx: NavContext | null = null;

export function init(ctx: NavContext): void {
  destroy();
  activeCtx = ctx;

  const toggle = qs<HTMLButtonElement>('[data-mount="nav-toggle"]');
  const mobileMenu = qs<HTMLElement>('[data-mount="mobile-menu"]');
  const progressEl = qs<HTMLElement>('[data-mount="scroll-progress"]');
  const mainEl = qs<HTMLElement>('main');
  const footerEl = qs<HTMLElement>('footer');
  let isOpen = false;
  let suppressHashScroll = false;
  const triggers: ScrollTrigger[] = [];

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

  const mobileAnchors = mobileMenu
    ? qsa<HTMLAnchorElement>('a[href^="#"]', mobileMenu)
    : [];
  const onMobileLinkClick = (): void => {
    if (isOpen) {
      setMenuOpen(false);
    }
  };

  const scrollToBaseHash = (href: string, immediate = false): boolean => {
    if (!href.startsWith('#') || !href.includes('?')) return false;
    const baseId = href.slice(1).split('?')[0];
    if (!baseId) return false;
    const section = document.getElementById(baseId);
    if (!section) return false;

    if (ctx.lenis) {
      ctx.lenis.scrollTo(section, { immediate });
    } else {
      section.scrollIntoView({ behavior: 'auto' });
    }
    return true;
  };

  const isHomePath = (): boolean => {
    const p = window.location.pathname;
    return p === '/' || p === '/index.html';
  };

  // Smooth scroll for local # and root-relative /# links on the home page (with optional ?intent=...)
  const onDocumentClick = (e: MouseEvent): void => {
    const target = e.target as Element | null;
    const anchor = target?.closest<HTMLAnchorElement>('a[href]');
    if (!anchor || anchor.dataset.placeholder === 'true') return;
    const rawHref = anchor.getAttribute('href');
    if (!rawHref) return;

    let hashHref = '';
    if (rawHref.startsWith('#')) {
      hashHref = rawHref;
    } else if (rawHref.startsWith('/#') && isHomePath()) {
      hashHref = rawHref.slice(1);
    } else {
      return;
    }

    if (
      hashHref === '#' ||
      (!hashHref.includes('?') && !rawHref.startsWith('/#'))
    ) {
      return;
    }

    const baseId = hashHref.slice(1).split('?')[0];
    if (!baseId) return;
    const section = document.getElementById(baseId);
    if (!section) return;

    e.preventDefault();
    if (isOpen) {
      setMenuOpen(false);
    }
    if (window.location.hash !== hashHref) {
      suppressHashScroll = true;
      window.history.pushState(null, '', hashHref);
    }
    if (hashHref.includes('?')) {
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    }
    suppressHashScroll = false;
    if (ctx.lenis) {
      ctx.lenis.scrollTo(section);
    } else {
      section.scrollIntoView({ behavior: 'auto' });
    }
  };

  const onHashChange = (): void => {
    if (suppressHashScroll) return;
    scrollToBaseHash(window.location.hash);
  };

  // Scroll progress line (2px vermilion scaleX)
  if (progressEl) {
    triggers.push(
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          progressEl.style.transform = `scaleX(${self.progress})`;
        },
      }),
    );
  }

  // Active nav link vermilion dot synced to sections via ScrollTrigger
  const desktopLinks = qsa<HTMLAnchorElement>(
    '[data-mount="nav-links"] a[href^="#"]',
  );
  const mobileNavLinks = qsa<HTMLAnchorElement>(
    '[data-mount="mobile-nav-links"] a[href^="#"]',
  );
  const allTrackableLinks = [...desktopLinks, ...mobileNavLinks];

  const setActiveHref = (href: string | null): void => {
    allTrackableLinks.forEach((link) => {
      const match = href !== null && link.getAttribute('href') === href;
      link.classList.toggle('is-active', match);
      if (match) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  for (const item of ctx.content.nav.links) {
    const baseId = item.href.startsWith('#')
      ? item.href.slice(1).split('?')[0]
      : '';
    const section = baseId ? document.getElementById(baseId) : null;
    if (!section) continue;

    triggers.push(
      ScrollTrigger.create({
        trigger: section,
        start: 'top 45%',
        end: 'bottom 45%',
        onToggle: (self) => {
          if (self.isActive) {
            setActiveHref(item.href);
          }
        },
      }),
    );
  }

  // Clear active dot when inside non-nav sections (#hero, #contact)
  for (const nonNavId of ['hero', 'contact']) {
    const el = document.getElementById(nonNavId);
    if (!el) continue;
    triggers.push(
      ScrollTrigger.create({
        trigger: el,
        start: 'top 45%',
        end: 'bottom 45%',
        onToggle: (self) => {
          if (self.isActive) {
            setActiveHref(null);
          }
        },
      }),
    );
  }

  toggle?.addEventListener('click', onToggleClick);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('hashchange', onHashChange);
  document.addEventListener('click', onDocumentClick);
  mobileAnchors.forEach((link) => {
    link.addEventListener('click', onMobileLinkClick);
  });

  cleanupFn = () => {
    triggers.forEach((t) => t.kill());
    triggers.length = 0;
    if (progressEl) {
      progressEl.style.transform = 'scaleX(0)';
    }
    setActiveHref(null);
    toggle?.removeEventListener('click', onToggleClick);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('hashchange', onHashChange);
    document.removeEventListener('click', onDocumentClick);
    mobileAnchors.forEach((link) => {
      link.removeEventListener('click', onMobileLinkClick);
    });
    if (isOpen) {
      setMenuOpen(false);
    }
    activeCtx = null;
  };
}

export function scrollToInitialHash(immediate = true): void {
  const hash = window.location.hash;
  if (!hash.startsWith('#') || !hash.includes('?')) return;
  const baseId = hash.slice(1).split('?')[0];
  if (!baseId) return;
  const section = document.getElementById(baseId);
  if (!section) return;

  const win = section.ownerDocument.defaultView;
  const run = (): void => {
    if (activeCtx?.lenis) {
      activeCtx.lenis.resize();
      activeCtx.lenis.scrollTo(section, { immediate });
    } else {
      section.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
    }
  };
  if (win) {
    win.requestAnimationFrame(run);
  } else {
    run();
  }
}

export function destroy(): void {
  cleanupFn?.();
  cleanupFn = null;
}
