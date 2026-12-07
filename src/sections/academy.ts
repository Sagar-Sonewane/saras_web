import type { SiteContent } from '../content/site';
import type { DeviceInfo } from '../core/device';
import { initCodeReviewDemo } from '../components/demos/codeReview';
import { initCertificateCard } from '../components/demos/certificate';
import { findElByCopy, qs } from '../utils/dom';

export interface AcademyContext {
  device: DeviceInfo;
  content: SiteContent;
}

let cleanupFn: (() => void) | null = null;

export function init(ctx: AcademyContext): void {
  destroy();

  const section = qs<HTMLElement>('#academy');
  if (!section) return;

  const { academy } = ctx.content;

  const label = findElByCopy<HTMLElement>(
    section,
    '.section-label',
    academy.label,
  );
  if (label) label.dataset.fx = 'scramble';

  const { before, accent, after } = academy.headline;
  const h2 = findElByCopy<HTMLElement>(
    section,
    'h2',
    `${before}${accent}${after}`,
  );
  if (h2) h2.dataset.fx = 'mask';

  const intro = findElByCopy<HTMLElement>(section, 'p', academy.intro);
  if (intro) intro.dataset.fx = 'reveal';

  const domainsLabel = findElByCopy<HTMLElement>(
    section,
    '.section-label',
    academy.domainsLabel,
  );
  if (domainsLabel) domainsLabel.dataset.fx = 'odo';

  const programLabel = findElByCopy<HTMLElement>(
    section,
    '.section-label',
    academy.programLabel,
  );
  if (programLabel) programLabel.dataset.fx = 'scramble';

  const commentBody = findElByCopy<HTMLElement>(
    section,
    'p',
    academy.codeReview.comment,
  );
  if (commentBody) commentBody.dataset.fx = 'type';

  const reviewEl = qs<HTMLElement>('[data-mount="academy-review"]', section);
  const certEl = qs<HTMLElement>('[data-mount="academy-cert-card"]', section);

  const reviewHandle = reviewEl
    ? initCodeReviewDemo(reviewEl, academy.codeReview, ctx.device.reducedMotion)
    : null;

  const certHandle = certEl ? initCertificateCard(certEl, ctx.device) : null;

  cleanupFn = () => {
    reviewHandle?.destroy();
    certHandle?.destroy();
  };
}

export function destroy(): void {
  cleanupFn?.();
  cleanupFn = null;
}
