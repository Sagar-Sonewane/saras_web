import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { SiteContent } from '../content/site';
import type { DeviceInfo } from '../core/device';
import { initCodeReviewDemo } from '../components/demos/codeReview';
import { initCertificateCard } from '../components/demos/certificate';
import { qs, qsa } from '../utils/dom';

gsap.registerPlugin(ScrollTrigger);

export interface AcademyContext {
  device: DeviceInfo;
  content: SiteContent;
}

let cleanupFn: (() => void) | null = null;

function fadeStaggeredList(
  container: HTMLElement,
  itemSelector: string,
  stagger: number,
  triggers: ScrollTrigger[],
  tweens: gsap.core.Tween[],
): void {
  const items = qsa<HTMLElement>(itemSelector, container);
  if (items.length === 0) return;

  if (container.getBoundingClientRect().top <= window.innerHeight * 0.94) {
    return;
  }

  gsap.set(items, { opacity: 0, y: 10 });

  let played = false;
  const play = (): void => {
    if (played) return;
    played = true;
    tweens.push(
      gsap.to(items, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
      }),
    );
  };

  triggers.push(
    ScrollTrigger.create({
      trigger: container,
      start: 'top 94%',
      once: true,
      onEnter: play,
      onEnterBack: play,
    }),
  );
}

export function init(ctx: AcademyContext): void {
  destroy();

  const section = qs<HTMLElement>('#academy');
  if (!section) return;

  const reviewEl = qs<HTMLElement>('[data-mount="academy-review"]', section);
  const certEl = qs<HTMLElement>('[data-mount="academy-cert-card"]', section);

  const reviewHandle = reviewEl
    ? initCodeReviewDemo(
        reviewEl,
        ctx.content.academy.codeReview,
        ctx.device.reducedMotion,
      )
    : null;

  const certHandle = certEl ? initCertificateCard(certEl, ctx.device) : null;

  const triggers: ScrollTrigger[] = [];
  const tweens: gsap.core.Tween[] = [];

  if (!ctx.device.reducedMotion) {
    const domainsList = qs<HTMLElement>(
      '[data-mount="academy-domains"]',
      section,
    );
    if (domainsList) {
      fadeStaggeredList(domainsList, '.tag', 0.03, triggers, tweens);
    }

    const programList = qs<HTMLElement>(
      '[data-mount="academy-program"]',
      section,
    );
    if (programList) {
      fadeStaggeredList(programList, '.program-step', 0.035, triggers, tweens);
    }
  }

  cleanupFn = () => {
    triggers.forEach((t) => t.kill());
    tweens.forEach((t) => t.kill());
    reviewHandle?.destroy();
    certHandle?.destroy();
  };
}

export function destroy(): void {
  cleanupFn?.();
  cleanupFn = null;
}
