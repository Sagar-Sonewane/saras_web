import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Project, SiteContent } from '../content/site';
import type { DeviceInfo } from '../core/device';
import {
  createProjectPanel,
  type ProjectPanelController,
} from '../components/founderProjects';
import { findElByCopy, qs, qsa } from '../utils/dom';

export interface ServicesContext {
  device: DeviceInfo;
  content: SiteContent;
}

let cleanupFn: (() => void) | null = null;

export function init(ctx: ServicesContext): void {
  destroy();

  const section = qs<HTMLElement>('#services');
  if (section) {
    const label = findElByCopy<HTMLElement>(
      section,
      '.section-label',
      ctx.content.services.label,
    );
    if (label) label.dataset.fx = 'scramble';

    const { before, accent, after } = ctx.content.services.headline;
    const h2 = findElByCopy<HTMLElement>(
      section,
      'h2',
      `${before}${accent}${after}`,
    );
    if (h2) h2.dataset.fx = 'mask';
  }

  const list = qs<HTMLElement>('[data-mount="services-list"]');
  const previewHost = qs<HTMLElement>('[data-mount="services-preview"]');
  if (!list) return;

  const projectById = new Map<string, Project>(
    ctx.content.services.panel.projects.map((p) => [p.id, p]),
  );

  const projectsForService = (id: string): Project[] => {
    const item = ctx.content.services.items.find((s) => s.id === id);
    if (!item) return [];
    return item.projectIds
      .map((pid) => projectById.get(pid))
      .filter((p): p is Project => Boolean(p));
  };

  const rows = qsa<HTMLLIElement>('.service-row', list);
  const desktopPanel = createProjectPanel(
    ctx.content.services.panel,
    ctx.device.reducedMotion,
    true,
  );
  const inlinePanels = new Map<string, ProjectPanelController>();
  const cleanups: Array<() => void> = [];

  if (previewHost) {
    previewHost.textContent = '';
    previewHost.append(desktopPanel.element);
  }

  let activeDesktopId = '';
  let openMobileId: string | null = null;

  const isMobileAccordion = (): boolean => window.innerWidth <= 1024;

  const showDesktopPreview = (id: string, animate: boolean): void => {
    rows.forEach((r) => {
      const match = r.dataset.service === id;
      r.classList.toggle('is-active', match);
    });

    if (activeDesktopId === id) return;
    const listForRow = projectsForService(id);
    if (listForRow.length === 0) return;

    activeDesktopId = id;
    desktopPanel.setProjects(listForRow, animate);
  };

  const toggleMobileAccordion = (id: string): void => {
    const nextId = openMobileId === id ? null : id;
    openMobileId = nextId;

    rows.forEach((r) => {
      const match = r.dataset.service === nextId;
      r.classList.toggle('is-open', match);
      r.classList.toggle('is-active', match);
      const trigger = qs<HTMLButtonElement>('.service-row__trigger', r);
      const slot = qs<HTMLElement>('[data-mount="service-demo"]', r);
      trigger?.setAttribute('aria-expanded', String(match));
      if (slot) slot.hidden = !match;
    });

    if (nextId) {
      inlinePanels.get(nextId)?.setProjects(projectsForService(nextId), true);
    }
    ScrollTrigger.refresh();
  };

  rows.forEach((row) => {
    const id = row.dataset.service ?? '';
    const trigger = qs<HTMLButtonElement>('.service-row__trigger', row);
    const slot = qs<HTMLElement>('[data-mount="service-demo"]', row);

    if (slot) {
      const inlineCtrl = createProjectPanel(
        ctx.content.services.panel,
        ctx.device.reducedMotion,
        false,
      );
      inlineCtrl.setProjects(projectsForService(id), false);
      slot.textContent = '';
      slot.hidden = true;
      slot.append(inlineCtrl.element);
      inlinePanels.set(id, inlineCtrl);
    }

    const onEnter = (): void => {
      if (!isMobileAccordion() && ctx.device.hoverCapable) {
        showDesktopPreview(id, true);
      }
    };

    const onFocusIn = (): void => {
      if (!isMobileAccordion()) {
        showDesktopPreview(id, true);
      }
    };

    const onClickTrigger = (): void => {
      if (isMobileAccordion()) {
        toggleMobileAccordion(id);
      } else {
        showDesktopPreview(id, true);
      }
    };

    row.addEventListener('pointerenter', onEnter);
    trigger?.addEventListener('focus', onFocusIn);
    trigger?.addEventListener('click', onClickTrigger);

    cleanups.push(() => {
      row.removeEventListener('pointerenter', onEnter);
      trigger?.removeEventListener('focus', onFocusIn);
      trigger?.removeEventListener('click', onClickTrigger);
    });
  });

  if (rows.length > 0 && !isMobileAccordion()) {
    const firstId = rows[0]?.dataset.service ?? 'web';
    showDesktopPreview(firstId, false);
  }

  const onResize = (): void => {
    if (!isMobileAccordion() && !activeDesktopId && rows.length > 0) {
      showDesktopPreview(rows[0]?.dataset.service ?? 'web', false);
    }
  };
  window.addEventListener('resize', onResize, { passive: true });
  cleanups.push(() => window.removeEventListener('resize', onResize));

  cleanupFn = () => {
    cleanups.forEach((fn) => fn());
    desktopPanel.destroy();
    inlinePanels.forEach((ctrl) => ctrl.destroy());
    inlinePanels.clear();
  };
}

export function destroy(): void {
  cleanupFn?.();
  cleanupFn = null;
}
