import type { SiteContent } from '../content/site';
import { findElByCopy, qs, qsa } from '../utils/dom';

export interface WorkContext {
  content: SiteContent;
}

let cleanupFn: (() => void) | null = null;

export function init(ctx: WorkContext): void {
  destroy();

  const section = qs<HTMLElement>('#work');
  if (section) {
    const label = findElByCopy<HTMLElement>(
      section,
      '.section-label',
      ctx.content.work.label,
    );
    if (label) label.dataset.fx = 'scramble';

    const { before, accent, after } = ctx.content.work.headline;
    const h2 = findElByCopy<HTMLElement>(
      section,
      'h2',
      `${before}${accent}${after}`,
    );
    if (h2) h2.dataset.fx = 'mask';
  }

  const list = qs<HTMLElement>('[data-mount="work-list"]');
  if (!list) return;

  const rows = qsa<HTMLLIElement>('.work-row', list);
  const cleanups: Array<() => void> = [];

  rows.forEach((row) => {
    const activate = (): void => {
      rows.forEach((r) => r.classList.toggle('is-active', r === row));
    };
    const clear = (): void => {
      row.classList.remove('is-active');
    };

    row.addEventListener('pointerenter', activate);
    row.addEventListener('pointerleave', clear);
    row.addEventListener('focusin', activate);
    row.addEventListener('focusout', clear);

    cleanups.push(() => {
      row.removeEventListener('pointerenter', activate);
      row.removeEventListener('pointerleave', clear);
      row.removeEventListener('focusin', activate);
      row.removeEventListener('focusout', clear);
    });
  });

  cleanupFn = () => {
    cleanups.forEach((fn) => fn());
  };
}

export function destroy(): void {
  cleanupFn?.();
  cleanupFn = null;
}
