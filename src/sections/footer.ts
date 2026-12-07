import type Lenis from 'lenis';
import type { SiteContent } from '../content/site';
import type { DeviceInfo } from '../core/device';
import { findElByCopy, qs, qsa } from '../utils/dom';

export interface FooterContext {
  lenis: Lenis | null;
  device: DeviceInfo;
  content: SiteContent;
}

let cleanupFn: (() => void) | null = null;

export function init(ctx: FooterContext): void {
  destroy();

  const footer = qs<HTMLElement>('#site-footer');
  if (!footer) return;

  const wordmarkText = findElByCopy<HTMLElement>(
    footer,
    '[data-mount="footer-wordmark-text"]',
    ctx.content.global.wordmark,
  );
  if (wordmarkText) {
    wordmarkText.dataset.fx = 'mask';
  }

  const placeholderLinks = qsa<HTMLAnchorElement>(
    'a[data-placeholder="true"]',
    footer,
  );
  const onPlaceholderClick = (e: MouseEvent): void => {
    e.preventDefault();
  };
  placeholderLinks.forEach((link) => {
    link.addEventListener('click', onPlaceholderClick);
  });

  const topBtn = qs<HTMLButtonElement>('[data-action="back-to-top"]', footer);
  const onBackToTop = (): void => {
    if (ctx.lenis) {
      ctx.lenis.scrollTo(0, { immediate: ctx.device.reducedMotion });
    } else {
      window.scrollTo({
        top: 0,
        behavior: ctx.device.reducedMotion ? 'auto' : 'smooth',
      });
    }
  };

  topBtn?.addEventListener('click', onBackToTop);

  cleanupFn = () => {
    topBtn?.removeEventListener('click', onBackToTop);
    placeholderLinks.forEach((link) => {
      link.removeEventListener('click', onPlaceholderClick);
    });
  };
}

export function destroy(): void {
  cleanupFn?.();
  cleanupFn = null;
}
