import { qs, qsa } from '../utils/dom';

let cleanupFn: (() => void) | null = null;

export function init(): void {
  destroy();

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
