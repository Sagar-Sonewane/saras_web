import type { SiteContent } from '../content/site';
import * as form from '../components/form';
import { findElByCopy, qs } from '../utils/dom';

export interface ContactContext {
  content: SiteContent;
}

export type ContactIntent = 'project' | 'academy' | 'other';

let cleanupFn: (() => void) | null = null;
let activeIntent: ContactIntent | null = null;

function parseIntentFromUrl(): ContactIntent | null {
  const hash = window.location.hash;
  const qIndex = hash.indexOf('?');
  const rawQuery =
    qIndex !== -1 ? hash.slice(qIndex + 1) : window.location.search.slice(1);
  if (!rawQuery) return null;

  const value = new URLSearchParams(rawQuery).get('intent');
  if (value === 'project' || value === 'academy' || value === 'other') {
    return value;
  }
  return null;
}

export function getActiveContactIntent(): ContactIntent | null {
  return activeIntent;
}

export function init(ctx: ContactContext): void {
  destroy();

  const section = qs<HTMLElement>('#contact');
  if (section) {
    const label = findElByCopy<HTMLElement>(
      section,
      '.section-label',
      ctx.content.contact.label,
    );
    if (label) label.dataset.fx = 'scramble';

    const { before, accent, after } = ctx.content.contact.headline;
    const h2 = findElByCopy<HTMLElement>(
      section,
      'h2',
      `${before}${accent}${after}`,
    );
    if (h2) h2.dataset.fx = 'mask';

    const accentEl = findElByCopy<HTMLElement>(section, 'h2 em', accent);
    if (accentEl) accentEl.dataset.fx = 'squiggle';
  }

  form.init({ content: ctx.content });

  const intentSelect = section
    ? qs<HTMLSelectElement>('#contact-intent', section)
    : null;
  const subEl = section ? qs<HTMLElement>('.contact-sub', section) : null;

  const applyIntentRouting = (): void => {
    const intent = parseIntentFromUrl();
    activeIntent = intent;

    if (subEl) {
      if (intent === 'project') {
        subEl.textContent = ctx.content.contact.intentSubtitles.project;
      } else if (intent === 'academy') {
        subEl.textContent = ctx.content.contact.intentSubtitles.academy;
      } else {
        subEl.textContent = ctx.content.contact.sub;
      }
    }

    if (intentSelect && intent) {
      const targetOption = ctx.content.contact.intentMap[intent];
      const hasOption = Array.from(intentSelect.options).some(
        (opt) => opt.value === targetOption,
      );
      if (hasOption) {
        intentSelect.value = targetOption;
        intentSelect.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }
  };

  applyIntentRouting();
  window.addEventListener('hashchange', applyIntentRouting);

  cleanupFn = () => {
    window.removeEventListener('hashchange', applyIntentRouting);
    activeIntent = null;
  };
}

export function destroy(): void {
  cleanupFn?.();
  cleanupFn = null;
  form.destroy();
}
