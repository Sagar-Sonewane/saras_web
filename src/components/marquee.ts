import type { DeviceInfo } from '../core/device';
import { qs } from '../utils/dom';

const MARQUEE_SPEED_PX_PER_SEC = 60;
const RESIZE_DEBOUNCE_MS = 150;

export interface MarqueeController {
  destroy: () => void;
}

export function initMarquee(
  device: DeviceInfo,
  root: ParentNode = document,
): MarqueeController {
  const marquee = qs<HTMLElement>('[data-mount="hero-marquee"]', root);
  const track = qs<HTMLElement>('[data-mount="hero-marquee-track"]', root);
  const group = qs<HTMLUListElement>('[data-mount="hero-marquee-group"]', root);
  const clone = qs<HTMLUListElement>('[data-mount="hero-marquee-clone"]', root);

  if (!marquee || !track || !group || !clone) {
    return { destroy: () => undefined };
  }

  const baseItems = Array.from(group.children).map(
    (node) => node.cloneNode(true) as HTMLLIElement,
  );
  if (baseItems.length === 0) {
    return { destroy: () => undefined };
  }

  const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const heroSection = marquee.closest<HTMLElement>('#hero') ?? marquee;

  let destroyed = false;
  let inView = true;
  let pageVisible = !document.hidden;
  let lastViewportWidth = 0;
  let resizeTimer: number | null = null;

  const syncPlayState = (): void => {
    marquee.classList.toggle('is-paused', !inView || !pageVisible);
  };

  const appendCopy = (ariaHidden: boolean): void => {
    const frag = document.createDocumentFragment();
    for (const item of baseItems) {
      const node = item.cloneNode(true) as HTMLLIElement;
      if (ariaHidden) {
        node.setAttribute('aria-hidden', 'true');
      }
      frag.append(node);
    }
    group.append(frag);
  };

  const rebuild = (): void => {
    if (destroyed) return;

    const isReduced = device.reducedMotion || reducedMq.matches;
    group.textContent = '';
    clone.textContent = '';

    // Always keep one semantic un-hidden base set
    appendCopy(false);

    if (isReduced) {
      marquee.classList.add('is-reduced');
      track.style.removeProperty('--marquee-duration');
      lastViewportWidth = marquee.getBoundingClientRect().width;
      return;
    }

    marquee.classList.remove('is-reduced');

    const viewportWidth =
      marquee.clientWidth ||
      document.documentElement.clientWidth ||
      window.innerWidth;
    lastViewportWidth = viewportWidth;

    const baseWidth = group.getBoundingClientRect().width;
    if (baseWidth <= 0) return;

    const minRepeats = Math.max(1, Math.ceil(viewportWidth / baseWidth));
    for (let i = 1; i < minRepeats; i += 1) {
      appendCopy(true);
    }

    // Subpixel guard so a single group always meets or exceeds viewport width
    let safety = 0;
    while (group.getBoundingClientRect().width < viewportWidth && safety < 12) {
      appendCopy(true);
      safety += 1;
    }

    const cloneFrag = document.createDocumentFragment();
    for (const child of Array.from(group.children)) {
      cloneFrag.append(child.cloneNode(true));
    }
    clone.append(cloneFrag);
    clone.setAttribute('aria-hidden', 'true');

    const groupWidth = group.getBoundingClientRect().width;
    if (groupWidth > 0) {
      const durationSec = Math.max(4, groupWidth / MARQUEE_SPEED_PX_PER_SEC);
      track.style.setProperty(
        '--marquee-duration',
        `${durationSec.toFixed(3)}s`,
      );
    }
  };

  const onResize = (): void => {
    if (resizeTimer !== null) {
      window.clearTimeout(resizeTimer);
    }
    resizeTimer = window.setTimeout(() => {
      resizeTimer = null;
      if (destroyed) return;
      const nextWidth = marquee.getBoundingClientRect().width;
      if (Math.abs(nextWidth - lastViewportWidth) >= 1) {
        rebuild();
      }
    }, RESIZE_DEBOUNCE_MS);
  };

  const onVisibilityChange = (): void => {
    pageVisible = !document.hidden;
    syncPlayState();
  };

  const onReducedChange = (): void => {
    rebuild();
  };

  let observer: IntersectionObserver | null = null;
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        inView = entry.isIntersecting;
        syncPlayState();
      },
      { threshold: 0 },
    );
    observer.observe(heroSection);
  }

  rebuild();
  syncPlayState();

  void document.fonts.ready.then(() => {
    if (!destroyed) {
      rebuild();
    }
  });

  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);
  reducedMq.addEventListener('change', onReducedChange);

  return {
    destroy: () => {
      destroyed = true;
      if (resizeTimer !== null) {
        window.clearTimeout(resizeTimer);
        resizeTimer = null;
      }
      observer?.disconnect();
      observer = null;
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      reducedMq.removeEventListener('change', onReducedChange);
      track.style.removeProperty('--marquee-duration');
      marquee.classList.remove('is-paused', 'is-reduced');
    },
  };
}
