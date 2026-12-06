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

  if (!ctx.device.reducedMotion) {
    const domainsList = qs<HTMLElement>(
      '[data-mount="academy-domains"]',
      section,
    );
    if (domainsList) {
      const tags = qsa<HTMLElement>('.tag', domainsList);
      gsap.set(tags, { opacity: 0, y: 12 });
      const st = ScrollTrigger.create({
        trigger: domainsList,
        start: 'top 86%',
        once: true,
        onEnter: () => {
          gsap.to(tags, {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.035,
            ease: 'expo.out',
          });
        },
      });
      triggers.push(st);
    }

    const programList = qs<HTMLElement>(
      '[data-mount="academy-program"]',
      section,
    );
    if (programList) {
      const steps = qsa<HTMLElement>('.program-step', programList);
      gsap.set(steps, { opacity: 0, y: 12 });
      const st = ScrollTrigger.create({
        trigger: programList,
        start: 'top 86%',
        once: true,
        onEnter: () => {
          gsap.to(steps, {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.04,
            ease: 'expo.out',
          });
        },
      });
      triggers.push(st);
    }
  }

  cleanupFn = () => {
    triggers.forEach((t) => t.kill());
    reviewHandle?.destroy();
    certHandle?.destroy();
  };
}

export function destroy(): void {
  cleanupFn?.();
  cleanupFn = null;
}
