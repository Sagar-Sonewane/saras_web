export function qs<T extends Element = Element>(
  selector: string,
  root: ParentNode = document,
): T | null {
  return root.querySelector<T>(selector);
}

export function qsa<T extends Element = Element>(
  selector: string,
  root: ParentNode = document,
): T[] {
  return Array.from(root.querySelectorAll<T>(selector));
}

export function normalizeCopyText(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

export function findElByCopy<T extends Element = HTMLElement>(
  root: ParentNode,
  selector: string,
  expectedText: string,
): T | null {
  const target = normalizeCopyText(expectedText);
  if (!target) return null;
  for (const el of qsa<T>(selector, root)) {
    if (normalizeCopyText(el.textContent ?? '') === target) {
      return el;
    }
  }
  return null;
}

export function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      'a, button, input, select, textarea, label, [role="button"]',
    ),
  );
}
