import type { SiteContent } from '../content/site';
import { findElByCopy, qs } from '../utils/dom';

export interface BeliefContext {
  content: SiteContent;
}

export function init(ctx: BeliefContext): void {
  const section = qs<HTMLElement>('#belief');
  if (!section) return;

  const label = findElByCopy<HTMLElement>(
    section,
    '.section-label',
    ctx.content.belief.label,
  );
  if (label) label.dataset.fx = 'scramble';

  const statement = findElByCopy<HTMLElement>(
    section,
    'p',
    ctx.content.belief.statement,
  );
  if (statement) statement.dataset.fx = 'reveal';
}

export function destroy(): void {
  // Stateless attribute setup only
}
