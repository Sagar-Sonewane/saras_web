import type { SiteContent } from '../content/site';
import type { DeviceInfo } from '../core/device';
import {
  createTypingBrowserDemo,
  type DemoInstance,
} from '../components/demos/typingBrowser';
import { createPhoneDemo } from '../components/demos/phone';
import { createChatDemo } from '../components/demos/chat';
import { qs, qsa } from '../utils/dom';

export interface ServicesContext {
  device: DeviceInfo;
  content: SiteContent;
}

let cleanupFn: (() => void) | null = null;

export function init(ctx: ServicesContext): void {
  destroy();

  const list = qs<HTMLElement>('[data-mount="services-list"]');
  if (!list) return;

  const rows = qsa<HTMLLIElement>('.service-row', list);
  const demos = new Map<string, DemoInstance>();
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

  let activeId: string | null = null;

  const activateRow = (row: HTMLLIElement, playAnim: boolean): void => {
    const id = row.dataset.service ?? '';
    rows.forEach((r) => {
      const match = r === row;
      r.classList.toggle('is-active', match);
      r.setAttribute('aria-expanded', String(match));
    });
    if (playAnim && activeId !== id) {
      demos.get(id)?.play();
    }
    activeId = id;
  };

  const deactivateAll = (): void => {
    activeId = null;
    rows.forEach((r) => {
      r.classList.remove('is-active');
      r.setAttribute('aria-expanded', 'false');
    });
  };

  rows.forEach((row) => {
    const id = row.dataset.service ?? '';
    const demoSlot = qs<HTMLElement>('[data-mount="service-demo"]', row);
    const demo = createDemoFor(id);

    if (demo && demoSlot) {
      demoSlot.textContent = '';
      demoSlot.append(demo.element);
      demos.set(id, demo);
    }

    const onEnter = (): void => {
      if (ctx.device.hoverCapable) {
        activateRow(row, true);
      }
    };

    const onFocus = (): void => {
      activateRow(row, true);
    };

    const onClick = (): void => {
      if (activeId === id && !ctx.device.hoverCapable) {
        deactivateAll();
      } else {
        activateRow(row, true);
      }
    };

    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (activeId === id) {
          deactivateAll();
        } else {
          activateRow(row, true);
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

  const onListLeave = (): void => {
    if (ctx.device.hoverCapable) {
      deactivateAll();
    }
  };
  list.addEventListener('pointerleave', onListLeave);

  cleanupFn = () => {
    list.removeEventListener('pointerleave', onListLeave);
    cleanups.forEach((fn) => fn());
    demos.forEach((d) => d.destroy());
    demos.clear();
  };
}

export function destroy(): void {
  cleanupFn?.();
  cleanupFn = null;
}
