import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { SiteContent } from '../content/site';
import type { DeviceInfo } from '../core/device';
import {
  createTypingBrowserDemo,
  type DemoInstance,
} from '../components/demos/typingBrowser';
import { createPhoneDemo } from '../components/demos/phone';
import { createChatDemo } from '../components/demos/chat';
import { findElByCopy, qs, qsa } from '../utils/dom';

export interface ServicesContext {
  device: DeviceInfo;
  content: SiteContent;
}

let cleanupFn: (() => void) | null = null;

export function init(ctx: ServicesContext): void {
  destroy();

  const section = qs<HTMLElement>('#services');
  if (section) {
    const label = findElByCopy<HTMLElement>(
      section,
      '.section-label',
      ctx.content.services.label,
    );
    if (label) label.dataset.fx = 'scramble';

    const { before, accent, after } = ctx.content.services.headline;
    const h2 = findElByCopy<HTMLElement>(
      section,
      'h2',
      `${before}${accent}${after}`,
    );
    if (h2) h2.dataset.fx = 'mask';
  }

  const list = qs<HTMLElement>('[data-mount="services-list"]');
  const previewHost = qs<HTMLElement>('[data-mount="services-preview"]');
  if (!list) return;

  const rows = qsa<HTMLLIElement>('.service-row', list);
  const desktopDemos = new Map<string, DemoInstance>();
  const mobileDemos = new Map<string, DemoInstance>();
  const cleanups: Array<() => void> = [];

  const createDemoFor = (id: string): DemoInstance | null => {
    const { demos: copy } = ctx.content.services;
    if (id === 'web') {
      return createTypingBrowserDemo(
        copy.browser,
        copy.badge,
        ctx.device.reducedMotion,
      );
    }
    if (id === 'mobile') {
      return createPhoneDemo(copy.phone, copy.badge, ctx.device.reducedMotion);
    }
    if (id === 'ai') {
      return createChatDemo(copy.chat, copy.badge, ctx.device.reducedMotion);
    }
    return null;
  };

  let activeDesktopId = '';
  let openMobileId: string | null = null;

  const isMobileAccordion = (): boolean => window.innerWidth <= 1024;

  const showDesktopPreview = (id: string, playAnim: boolean): void => {
    rows.forEach((r) => {
      const match = r.dataset.service === id;
      r.classList.toggle('is-active', match);
    });

    if (!previewHost || activeDesktopId === id) return;
    const demo = desktopDemos.get(id);
    if (!demo) return;

    activeDesktopId = id;
    previewHost.textContent = '';
    previewHost.append(demo.element);
    if (playAnim) {
      demo.play();
    }
  };

  const toggleMobileAccordion = (id: string): void => {
    const nextId = openMobileId === id ? null : id;
    openMobileId = nextId;

    rows.forEach((r) => {
      const match = r.dataset.service === nextId;
      r.classList.toggle('is-open', match);
      r.classList.toggle('is-active', match);
      r.setAttribute('aria-expanded', String(match));
    });

    if (nextId) {
      mobileDemos.get(nextId)?.play();
    }
    ScrollTrigger.refresh();
  };

  rows.forEach((row) => {
    const id = row.dataset.service ?? '';
    const desktopDemo = createDemoFor(id);
    const mobileDemo = createDemoFor(id);

    if (desktopDemo) {
      desktopDemos.set(id, desktopDemo);
    }

    const accordionSlot = qs<HTMLElement>('[data-mount="service-demo"]', row);
    if (mobileDemo && accordionSlot) {
      accordionSlot.textContent = '';
      accordionSlot.append(mobileDemo.element);
      mobileDemos.set(id, mobileDemo);
    }

    const onEnter = (): void => {
      if (!isMobileAccordion() && ctx.device.hoverCapable) {
        showDesktopPreview(id, true);
      }
    };

    const onFocus = (): void => {
      if (!isMobileAccordion()) {
        showDesktopPreview(id, true);
      }
    };

    const onClick = (): void => {
      if (isMobileAccordion()) {
        toggleMobileAccordion(id);
      } else {
        showDesktopPreview(id, true);
      }
    };

    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (isMobileAccordion()) {
          toggleMobileAccordion(id);
        } else {
          showDesktopPreview(id, true);
        }
      }
    };

    row.addEventListener('pointerenter', onEnter);
    row.addEventListener('focusin', onFocus);
    row.addEventListener('click', onClick);
    row.addEventListener('keydown', onKeyDown);

    cleanups.push(() => {
      row.removeEventListener('pointerenter', onEnter);
      row.removeEventListener('focusin', onFocus);
      row.removeEventListener('click', onClick);
      row.removeEventListener('keydown', onKeyDown);
    });
  });

  // Populate default desktop preview without playing animation until interaction/enter
  const firstId = rows[0]?.dataset.service ?? '';
  if (firstId) {
    showDesktopPreview(firstId, false);
  }

  cleanupFn = () => {
    cleanups.forEach((fn) => fn());
    desktopDemos.forEach((d) => d.destroy());
    mobileDemos.forEach((d) => d.destroy());
    desktopDemos.clear();
    mobileDemos.clear();
  };
}

export function destroy(): void {
  cleanupFn?.();
  cleanupFn = null;
}
