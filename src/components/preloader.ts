import gsap from 'gsap';
import type { DeviceInfo } from '../core/device';
import { qs, qsa } from '../utils/dom';

let activeTimeline: gsap.core.Timeline | null = null;

function finishImmediately(overlay: HTMLElement | null): void {
  document.documentElement.classList.remove('is-preloading');
  if (overlay) {
    overlay.style.display = 'none';
  }
}

export async function runPreloader(
  device: DeviceInfo,
  waitForReady: Promise<void>,
): Promise<void> {
  const overlay = qs<HTMLElement>('[data-mount="preloader"]');
  if (device.reducedMotion || !overlay) {
    finishImmediately(overlay);
    return;
  }

  const letters = qsa<SVGGeometryElement>('.preloader__letter', overlay);
  const dot = qs<HTMLElement>('.preloader__dot', overlay);

  letters.forEach((path) => {
    const length = path.getTotalLength();
    path.style.strokeDasharray = `${length}`;
    path.style.strokeDashoffset = `${length}`;
  });
  if (dot) {
    gsap.set(dot, { scale: 0 });
  }

  const drawDone = new Promise<void>((resolve) => {
    activeTimeline = gsap.timeline({ onComplete: resolve });
    activeTimeline.to(letters, {
      strokeDashoffset: 0,
      duration: 0.35,
      stagger: 0.03,
      ease: 'power2.out',
    });
    if (dot) {
      activeTimeline.to(
        dot,
        { scale: 1, duration: 0.2, ease: 'back.out(2)' },
        '-=0.14',
      );
    }
  });

  // Never exceed ~0.55s waiting for fonts + WebGL first frame so total stays fast for LCP
  const maxWait = new Promise<void>((resolve) => {
    window.setTimeout(resolve, 550);
  });

  await Promise.all([drawDone, Promise.race([waitForReady, maxWait])]);

  await new Promise<void>((resolve) => {
    activeTimeline = gsap.timeline({
      onComplete: () => {
        finishImmediately(overlay);
        resolve();
      },
    });
    activeTimeline.to(overlay, {
      clipPath: 'inset(0 0 100% 0)',
      duration: 0.38,
      ease: 'power3.inOut',
    });
  });
}

export function destroy(): void {
  activeTimeline?.kill();
  activeTimeline = null;
}
