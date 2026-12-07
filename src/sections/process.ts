import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { SiteContent } from '../content/site';
import type { DeviceInfo } from '../core/device';
import { createChecklistDemo } from '../components/demos/checklist';
import { findElByCopy, qs, qsa } from '../utils/dom';

gsap.registerPlugin(ScrollTrigger);

export interface ProcessContext {
  device: DeviceInfo;
  content: SiteContent;
}

let cleanupFn: (() => void) | null = null;

export function init(ctx: ProcessContext): void {
  destroy();

  const section = qs<HTMLElement>('#process');
  if (section) {
    const label = findElByCopy<HTMLElement>(
      section,
      '.section-label',
      ctx.content.process.label,
    );
    if (label) label.dataset.fx = 'scramble';

    const { before, accent, after } = ctx.content.process.headline;
    const h2 = findElByCopy<HTMLElement>(
      section,
      'h2',
      `${before}${accent}${after}`,
    );
    if (h2) h2.dataset.fx = 'mask';
  }
  const track = qs<HTMLElement>(
    '[data-mount="process-track"]',
    section ?? document,
  );
  const lineFill = qs<HTMLElement>(
    '[data-mount="process-line-fill"]',
    section ?? document,
  );
  const checklistEl = qs<HTMLElement>(
    '[data-mount="process-checklist"]',
    section ?? document,
  );
  if (!section || !checklistEl) return;

  const stepEls = qsa<HTMLElement>('.process-step', section);
  const checklist = createChecklistDemo(
    checklistEl,
    ctx.content.process.steps,
    ctx.device.reducedMotion,
  );

  const setActiveSteps = (count: number): void => {
    stepEls.forEach((el, idx) => {
      el.classList.toggle('is-active', idx < count);
    });
    checklist.setCompleted(count);
  };

  if (ctx.device.reducedMotion) {
    if (lineFill) {
      gsap.set(lineFill, { scaleX: 1 });
    }
    setActiveSteps(stepEls.length);
    cleanupFn = () => checklist.destroy();
    return;
  }

  if (lineFill) {
    gsap.set(lineFill, { scaleX: 0, transformOrigin: 'left center' });
  }

  const trigger = ScrollTrigger.create({
    trigger: track ?? section,
    start: 'top 76%',
    end: 'bottom 42%',
    scrub: true,
    onUpdate: (self) => {
      const p = self.progress;
      if (lineFill) {
        gsap.set(lineFill, { scaleX: p });
      }
      const completed =
        p < 0.04 ? 0 : Math.min(stepEls.length, Math.ceil(p * stepEls.length));
      setActiveSteps(completed);
    },
  });

  cleanupFn = () => {
    trigger.kill();
    checklist.destroy();
  };
}

export function destroy(): void {
  cleanupFn?.();
  cleanupFn = null;
}
