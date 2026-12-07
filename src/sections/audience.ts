import type { SiteContent } from '../content/site';
import { findElByCopy, qs } from '../utils/dom';

export interface AudienceContext {
  content: SiteContent;
}

export function init(ctx: AudienceContext): void {
  const section = qs<HTMLElement>('#audience');
  if (!section) return;

  const label = findElByCopy<HTMLElement>(
    section,
    '.section-label',
    ctx.content.audience.label,
  );
  if (label) label.dataset.fx = 'scramble';
}

export function destroy(): void {
  // Stateless attribute setup only
}
