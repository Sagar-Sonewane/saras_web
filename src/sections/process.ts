import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { SiteContent } from '../content/site';
import type { DeviceInfo } from '../core/device';
import {
  animateTestChecksOnce,
  buildProcessStepContent,
  createProcessSwapTimeline,
} from '../components/processExplorer';
import { findElByCopy, qs, qsa } from '../utils/dom';

gsap.registerPlugin(ScrollTrigger);

export interface ProcessContext {
  device: DeviceInfo;
  content: SiteContent;
}

const MOBILE_MQ = '(max-width: 900px)';

let cleanupFn: (() => void) | null = null;

export function init(ctx: ProcessContext): void {
  destroy();

  const section = qs<HTMLElement>('#process');
  if (!section) return;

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

  const lineFill = qs<HTMLElement>('[data-mount="process-line-fill"]', section);
  const desktopPanel = qs<HTMLElement>(
    '[data-mount="process-desktop-panel"]',
    section,
  );
  const stepItems = qsa<HTMLElement>('[data-process-item]', section);
  const tabs = qsa<HTMLButtonElement>('[data-process-tab]', section);
  if (tabs.length === 0 || ctx.content.process.steps.length === 0) return;

  const isMobile = (): boolean => window.matchMedia(MOBILE_MQ).matches;
  const isFinePointer = window.matchMedia(
    '(hover: hover) and (pointer: fine)',
  ).matches;

  let activeIdx = 0;
  let mobileOpenIdx: number | null = 0;
  let swapTl: gsap.core.Timeline | null = null;
  let lineTween: gsap.core.Tween | null = null;
  let cancelCheckTimers: () => void = () => {};
  let testChecksPlayed = false;
  const cleanups: Array<() => void> = [];

  const updateProgressLine = (idx: number, animate: boolean): void => {
    if (!lineFill) return;
    const progress = (idx + 1) / Math.max(1, ctx.content.process.steps.length);
    lineTween?.kill();
    if (ctx.device.reducedMotion || !animate) {
      gsap.set(lineFill, { scaleX: progress, transformOrigin: 'left center' });
    } else {
      lineTween = gsap.to(lineFill, {
        scaleX: progress,
        duration: 0.5,
        ease: 'expo.out',
        transformOrigin: 'left center',
      });
    }
  };

  const renderMobilePanel = (idx: number): void => {
    stepItems.forEach((item, i) => {
      const btn = tabs[i];
      const slot = qs<HTMLElement>('[data-process-mobile-panel]', item);
      const step = ctx.content.process.steps[i];
      const open = mobileOpenIdx === i;

      item.classList.toggle('is-active', open);
      btn?.setAttribute('aria-expanded', String(open));
      btn?.setAttribute('aria-selected', String(open));

      if (!slot || !step) return;
      if (open && slot.childElementCount === 0) {
        slot.append(
          buildProcessStepContent(
            step,
            ctx.content.process.explorer,
            ctx.device.reducedMotion,
            testChecksPlayed,
          ),
        );
      }
      slot.hidden = !open;
      if (open && step.illustration.kind === 'checks' && !testChecksPlayed) {
        testChecksPlayed = true;
        cancelCheckTimers();
        cancelCheckTimers = animateTestChecksOnce(
          slot,
          ctx.device.reducedMotion,
        );
      }
    });

    updateProgressLine(mobileOpenIdx ?? idx, true);
    ScrollTrigger.refresh();
  };

  const selectStep = (idx: number, animate: boolean): void => {
    const step = ctx.content.process.steps[idx];
    if (!step) return;

    activeIdx = idx;
    updateProgressLine(idx, animate);

    tabs.forEach((tab, i) => {
      const selected = i === idx;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      stepItems[i]?.classList.toggle('is-active', selected);
    });

    if (desktopPanel) {
      const activeTab = tabs[idx];
      if (activeTab) {
        desktopPanel.setAttribute('aria-labelledby', activeTab.id);
      }

      swapTl?.kill();
      cancelCheckTimers();

      const nextNode = buildProcessStepContent(
        step,
        ctx.content.process.explorer,
        ctx.device.reducedMotion,
        testChecksPlayed,
      );

      const triggerChecksIfNeeded = (): void => {
        if (step.illustration.kind === 'checks' && !testChecksPlayed) {
          testChecksPlayed = true;
          cancelCheckTimers = animateTestChecksOnce(
            desktopPanel,
            ctx.device.reducedMotion,
          );
        }
      };

      if (!animate || ctx.device.reducedMotion) {
        desktopPanel.textContent = '';
        desktopPanel.append(nextNode);
        triggerChecksIfNeeded();
      } else {
        swapTl = createProcessSwapTimeline(
          desktopPanel,
          nextNode,
          ctx.device.reducedMotion,
          triggerChecksIfNeeded,
        );
      }
    }
  };

  tabs.forEach((tab, idx) => {
    const onClick = (): void => {
      if (isMobile()) {
        mobileOpenIdx = mobileOpenIdx === idx ? null : idx;
        renderMobilePanel(idx);
      } else {
        if (idx !== activeIdx) selectStep(idx, true);
      }
    };

    const onEnter = (): void => {
      if (!isMobile() && isFinePointer && idx !== activeIdx) {
        selectStep(idx, true);
      }
    };

    const onFocus = (): void => {
      if (!isMobile() && idx !== activeIdx) {
        selectStep(idx, true);
      }
    };

    const onKeyDown = (e: KeyboardEvent): void => {
      if (isMobile()) return;
      const count = tabs.length;
      let nextIdx: number | null = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        nextIdx = (idx + 1) % count;
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        nextIdx = (idx - 1 + count) % count;
      } else if (e.key === 'Home') {
        nextIdx = 0;
      } else if (e.key === 'End') {
        nextIdx = count - 1;
      }

      if (nextIdx !== null) {
        e.preventDefault();
        tabs[nextIdx]?.focus();
        selectStep(nextIdx, true);
      }
    };

    tab.addEventListener('click', onClick);
    tab.addEventListener('pointerenter', onEnter);
    tab.addEventListener('focus', onFocus);
    tab.addEventListener('keydown', onKeyDown);

    cleanups.push(() => {
      tab.removeEventListener('click', onClick);
      tab.removeEventListener('pointerenter', onEnter);
      tab.removeEventListener('focus', onFocus);
      tab.removeEventListener('keydown', onKeyDown);
    });
  });

  if (isMobile()) {
    mobileOpenIdx = 0;
    renderMobilePanel(0);
  } else {
    selectStep(0, false);
  }

  let wasMobile = isMobile();
  const onResize = (): void => {
    const nowMobile = isMobile();
    if (nowMobile === wasMobile) return;
    wasMobile = nowMobile;
    if (nowMobile) {
      mobileOpenIdx = activeIdx;
      renderMobilePanel(activeIdx);
    } else {
      stepItems.forEach((item) => {
        const slot = qs<HTMLElement>('[data-process-mobile-panel]', item);
        if (slot) slot.hidden = true;
      });
      selectStep(activeIdx, false);
    }
  };
  window.addEventListener('resize', onResize, { passive: true });
  cleanups.push(() => window.removeEventListener('resize', onResize));

  cleanupFn = () => {
    swapTl?.kill();
    lineTween?.kill();
    cancelCheckTimers();
    cleanups.forEach((fn) => fn());
  };
}

export function destroy(): void {
  cleanupFn?.();
  cleanupFn = null;
}
