import { ScrollTrigger } from 'gsap/ScrollTrigger';
import gsap from 'gsap';
import { qsa, qs } from '../utils/dom';

gsap.registerPlugin(ScrollTrigger);

let cleanupFn: (() => void) | null = null;

/**
 * Sync the fixed navigation bar theme to whichever [data-theme] section sits under it.
 * Evaluates live bounding rects on scroll and ScrollTrigger refresh so dynamic height changes
 * (e.g. Team accordion Flip or resize) never cause stale theme state.
 */
export function init(): void {
  destroy();

  const header = qs<HTMLElement>('[data-mount="site-header"]');
  const sections = qsa<HTMLElement>('main > section[data-theme]');
  if (!header || sections.length === 0) return;

  const syncHeaderTheme = (): void => {
    const probeY = 40;
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      const theme = section.dataset.theme;
      if (!theme) continue;
      const rect = section.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom > probeY) {
        if (header.dataset.theme !== theme) {
          header.dataset.theme = theme;
        }
        return;
      }
    }
  };

  syncHeaderTheme();

  let rafPending = false;
  const onScroll = (): void => {
    if (rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(() => {
      rafPending = false;
      syncHeaderTheme();
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  ScrollTrigger.addEventListener('refresh', syncHeaderTheme);

  cleanupFn = () => {
    window.removeEventListener('scroll', onScroll);
    ScrollTrigger.removeEventListener('refresh', syncHeaderTheme);
  };
}

export function destroy(): void {
  cleanupFn?.();
  cleanupFn = null;
}
