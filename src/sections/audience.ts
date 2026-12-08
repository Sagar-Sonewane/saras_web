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

  const { before, accent, after } = ctx.content.audience.headline;
  const h2 = findElByCopy<HTMLElement>(
    section,
    'h2',
    `${before}${accent}${after}`,
  );
  if (h2) h2.dataset.fx = 'mask';
}

export function destroy(): void {
  // Stateless attribute setup only
}
