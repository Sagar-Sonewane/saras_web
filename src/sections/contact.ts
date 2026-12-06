import type { SiteContent } from '../content/site';
import * as form from '../components/form';

export interface ContactContext {
  content: SiteContent;
}

export function init(ctx: ContactContext): void {
  destroy();
  form.init({ content: ctx.content });
}

export function destroy(): void {
  form.destroy();
}
