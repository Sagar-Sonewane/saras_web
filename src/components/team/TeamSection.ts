import gsap from 'gsap';
import Flip from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { SiteContent } from '../../content/site';
import type { DeviceInfo } from '../../core/device';
import { findElByCopy, qs, qsa } from '../../utils/dom';

gsap.registerPlugin(Flip, ScrollTrigger);

export interface TeamSectionContext {
  device: DeviceInfo;
  content: SiteContent;
}

const HOVER_INTENT_MS = 120;
const LEAVE_GRACE_MS = 180;
const FLIP_OPEN_DURATION = 0.65;
const FLIP_CLOSE_DURATION = 0.55;
const POINTER_MOVE_THRESHOLD_PX = 2;

/**
 * Exact cubic-bezier(0.22, 1, 0.36, 1) curve for GSAP Flip & reveal easing.
 */
function cubicBezierEditorial(t: number): number {
  const x1 = 0.22;
  const y1 = 1;
  const x2 = 0.36;
  const y2 = 1;

  const sampleCurveX = (u: number): number =>
    ((1 - 3 * x2 + 3 * x1) * u + (3 * x2 - 6 * x1)) * u * u + 3 * x1 * u;
  const sampleCurveY = (u: number): number =>
    ((1 - 3 * y2 + 3 * y1) * u + (3 * y2 - 6 * y1)) * u * u + 3 * y1 * u;
  const sampleCurveDerivX = (u: number): number =>
    3 * (1 - 3 * x2 + 3 * x1) * u * u + 2 * (3 * x2 - 6 * x1) * u + 3 * x1;

  let u = t;
  for (let i = 0; i < 6; i += 1) {
    const err = sampleCurveX(u) - t;
    if (Math.abs(err) < 1e-5) break;
    const dx = sampleCurveDerivX(u);
    if (Math.abs(dx) < 1e-6) break;
    u -= err / dx;
  }
  u = Math.max(0, Math.min(1, u));
  return sampleCurveY(u);
}

let cleanupFn: (() => void) | null = null;

export function mountTeamSection(ctx: TeamSectionContext): void {
  destroyTeamSection();

  const section = qs<HTMLElement>('#team');
  if (!section) return;

  const label = findElByCopy<HTMLElement>(
    section,
    '.section-label',
    ctx.content.team.label,
  );
  if (label) label.dataset.fx = 'scramble';

  const { before, accent, after } = ctx.content.team.headline;
  const h2 = findElByCopy<HTMLElement>(
    section,
    'h2',
    `${before}${accent}${after}`,
  );
  if (h2) h2.dataset.fx = 'mask';

  const list = qs<HTMLElement>('[data-mount="team-list"]', section);
  const hintEl = qs<HTMLElement>('[data-mount="team-hint"]', section);
  const items = qsa<HTMLElement>('[data-team-item]', section);
  const mediaEls = qsa<HTMLElement>('[data-team-media]', section);
  const nameEls = qsa<HTMLElement>('[data-team-name]', section);
  if (items.length === 0) return;

  const flipTargets: HTMLElement[] = [...items, ...mediaEls, ...nameEls];

  // All rows start collapsed on initial load
  let openId: string | null = null;
  let pinnedId: string | null = null;
  let hoveredId: string | null = null;
  let hintDismissed = false;

  let activeFlip: gsap.core.Timeline | null = null;
  let activeTextTl: gsap.core.Timeline | null = null;
  let hoverTimer: number | null = null;
  let leaveTimer: number | null = null;
  let resizeTimer: number | null = null;
  let lastWidth = window.innerWidth;
  let lastPointerX: number | null = null;
  let lastPointerY: number | null = null;

  const clearHoverTimer = (): void => {
    if (hoverTimer !== null) {
      window.clearTimeout(hoverTimer);
      hoverTimer = null;
    }
  };

  const clearLeaveTimer = (): void => {
    if (leaveTimer !== null) {
      window.clearTimeout(leaveTimer);
      leaveTimer = null;
    }
  };

  const dismissHint = (): void => {
    if (hintDismissed) return;
    hintDismissed = true;
    hintEl?.classList.add('is-dismissed');
  };

  const resetInlineStyles = (): void => {
    gsap.set(flipTargets, {
      clearProps:
        'transform,width,height,top,left,right,bottom,borderRadius,fontSize,lineHeight,position,zIndex',
    });
    for (const item of items) {
      item.classList.remove('is-animating');
      const clearNodes = [
        qs<HTMLElement>('.team-portrait-label', item),
        qs<HTMLElement>('.team-expanded-kicker', item),
        qs<HTMLElement>('.team-collapsed-meta', item),
        qs<HTMLElement>('.team-line', item),
        qs<HTMLElement>('.team-bio-group', item),
        qs<HTMLElement>('.team-statement', item),
        ...qsa<HTMLElement>('.team-tag', item),
        ...qsa<HTMLElement>('.team-link-item', item),
      ].filter((node): node is HTMLElement => node !== null);
      if (clearNodes.length > 0) {
        gsap.set(clearNodes, { clearProps: 'opacity,transform,visibility' });
      }
    }
  };

  const applyDomState = (nextOpenId: string | null): void => {
    for (const item of items) {
      const id = item.dataset.memberId ?? '';
      const isTargetOpen = nextOpenId !== null && id === nextOpenId;
      item.classList.toggle('is-open', isTargetOpen);

      const trigger = qs<HTMLButtonElement>('.team-trigger', item);
      trigger?.setAttribute('aria-expanded', String(isTargetOpen));

      const panel = qs<HTMLElement>('.team-panel', item);
      if (panel) {
        panel.hidden = !isTargetOpen;
      }
    }
  };

  applyDomState(null);

  const setOpenMember = (nextId: string | null): void => {
    clearHoverTimer();
    const prevId = openId;
    if (prevId === nextId) return;

    const prevItem = prevId
      ? (items.find((el) => el.dataset.memberId === prevId) ?? null)
      : null;
    const nextItem = nextId
      ? (items.find((el) => el.dataset.memberId === nextId) ?? null)
      : null;

    if (ctx.device.reducedMotion) {
      activeFlip?.kill();
      activeTextTl?.kill();
      activeFlip = null;
      activeTextTl = null;
      resetInlineStyles();
      openId = nextId;
      applyDomState(nextId);
      ScrollTrigger.refresh();
      return;
    }

    const state = Flip.getState(flipTargets, {
      props: 'borderRadius,fontSize',
    });

    activeFlip?.kill();
    activeTextTl?.kill();
    activeFlip = null;
    activeTextTl = null;
    resetInlineStyles();

    openId = nextId;
    applyDomState(nextId);

    for (const item of items) {
      item.classList.add('is-animating');
    }

    const textTl = gsap.timeline({
      onComplete: () => {
        activeTextTl = null;
      },
    });

    if (prevItem) {
      const prevCollapsedMeta = qs<HTMLElement>(
        '.team-collapsed-meta',
        prevItem,
      );
      if (prevCollapsedMeta) {
        gsap.set(prevCollapsedMeta, { opacity: 0 });
        textTl.to(
          prevCollapsedMeta,
          {
            opacity: 1,
            duration: 0.24,
            ease: cubicBezierEditorial,
            clearProps: 'opacity',
          },
          0.16,
        );
      }
    }

    if (nextItem) {
      const nextCaption = qs<HTMLElement>('.team-portrait-label', nextItem);
      const nextKicker = qs<HTMLElement>('.team-expanded-kicker', nextItem);
      const nextHeadline = qs<HTMLElement>('.team-line', nextItem);
      const nextBioGroup = qs<HTMLElement>('.team-bio-group', nextItem);
      const nextStatement = qs<HTMLElement>('.team-statement', nextItem);
      const nextTags = qsa<HTMLElement>('.team-tag', nextItem);
      const nextLinks = qsa<HTMLElement>('.team-link-item', nextItem);

      const headerFadeIn = [nextCaption, nextKicker].filter(
        (el): el is HTMLElement => el !== null,
      );
      if (headerFadeIn.length > 0) {
        gsap.set(headerFadeIn, { opacity: 0, y: 8 });
        textTl.to(
          headerFadeIn,
          {
            opacity: 1,
            y: 0,
            duration: 0.35,
            ease: cubicBezierEditorial,
            clearProps: 'opacity,transform',
          },
          0.12,
        );
      }

      const contentBlocks = [nextHeadline, nextBioGroup, nextStatement].filter(
        (el): el is HTMLElement => el !== null,
      );
      if (contentBlocks.length > 0) {
        gsap.set(contentBlocks, { opacity: 0, y: 10 });
        textTl.to(
          contentBlocks,
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            stagger: 0.05,
            ease: cubicBezierEditorial,
            clearProps: 'opacity,transform',
          },
          0.18,
        );
      }

      if (nextTags.length > 0) {
        gsap.set(nextTags, { opacity: 0, y: 10 });
        textTl.to(
          nextTags,
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            stagger: 0.05,
            ease: cubicBezierEditorial,
            clearProps: 'opacity,transform',
          },
          0.28,
        );
      }

      if (nextLinks.length > 0) {
        gsap.set(nextLinks, { opacity: 0, y: 10 });
        textTl.to(
          nextLinks,
          {
            opacity: 1,
            y: 0,
            duration: 0.38,
            stagger: 0.05,
            ease: cubicBezierEditorial,
            clearProps: 'opacity,transform',
          },
          0.36,
        );
      }
    }

    activeTextTl = textTl;

    const flipDuration =
      nextItem !== null ? FLIP_OPEN_DURATION : FLIP_CLOSE_DURATION;

    activeFlip = Flip.from(state, {
      duration: flipDuration,
      ease: cubicBezierEditorial,
      scale: false,
      nested: true,
      prune: true,
      onComplete: () => {
        activeFlip = null;
        gsap.set(flipTargets, {
          clearProps:
            'transform,width,height,top,left,right,bottom,borderRadius,fontSize,lineHeight,position,zIndex',
        });
        for (const item of items) {
          item.classList.remove('is-animating');
        }
        ScrollTrigger.refresh();
      },
    });
  };

  const listeners: Array<() => void> = [];

  for (const item of items) {
    const id = item.dataset.memberId ?? '';
    const trigger = qs<HTMLButtonElement>('.team-trigger', item);
    if (!trigger || !id) continue;

    const onClick = (): void => {
      dismissHint();
      clearHoverTimer();
      clearLeaveTimer();

      if (pinnedId === id) {
        pinnedId = null;
        setOpenMember(null);
      } else {
        pinnedId = id;
        setOpenMember(id);
      }
    };

    trigger.addEventListener('click', onClick);
    listeners.push(() => trigger.removeEventListener('click', onClick));
  }

  // Desktop hover-intent opens unpinned rows; pointer movement threshold prevents Flip shift loops
  const isFinePointer = window.matchMedia(
    '(hover: hover) and (pointer: fine)',
  ).matches;

  if (isFinePointer && list) {
    const onPointerMove = (e: PointerEvent): void => {
      if (e.pointerType === 'touch') return;
      clearLeaveTimer();

      if (lastPointerX !== null && lastPointerY !== null) {
        const dist = Math.hypot(
          e.clientX - lastPointerX,
          e.clientY - lastPointerY,
        );
        if (dist <= POINTER_MOVE_THRESHOLD_PX) return;
      }
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;

      if (activeFlip !== null || pinnedId !== null) return;

      const targetItem = (e.target as Element | null)?.closest<HTMLElement>(
        '[data-team-item]',
      );
      const nextId = targetItem?.dataset.memberId ?? null;
      if (!nextId) return;

      if (nextId === openId) {
        hoveredId = nextId;
        clearHoverTimer();
        return;
      }

      if (hoveredId === nextId && hoverTimer !== null) {
        return;
      }

      hoveredId = nextId;
      clearHoverTimer();

      hoverTimer = window.setTimeout(() => {
        hoverTimer = null;
        if (activeFlip !== null || pinnedId !== null || hoveredId !== nextId) {
          return;
        }
        dismissHint();
        setOpenMember(nextId);
      }, HOVER_INTENT_MS);
    };

    const onPointerLeaveList = (e: PointerEvent): void => {
      if (e.pointerType === 'touch') return;
      hoveredId = null;
      lastPointerX = null;
      lastPointerY = null;
      clearHoverTimer();

      if (pinnedId !== null || openId === null) return;
      clearLeaveTimer();
      leaveTimer = window.setTimeout(() => {
        leaveTimer = null;
        if (pinnedId !== null || activeFlip !== null) return;
        setOpenMember(null);
      }, LEAVE_GRACE_MS);
    };

    list.addEventListener('pointermove', onPointerMove, { passive: true });
    list.addEventListener('pointerleave', onPointerLeaveList, {
      passive: true,
    });
    listeners.push(() => {
      list.removeEventListener('pointermove', onPointerMove);
      list.removeEventListener('pointerleave', onPointerLeaveList);
    });
  }

  const onResize = (): void => {
    const nextWidth = window.innerWidth;
    if (nextWidth === lastWidth) return;
    lastWidth = nextWidth;

    if (activeFlip || activeTextTl) {
      activeFlip?.kill();
      activeTextTl?.kill();
      activeFlip = null;
      activeTextTl = null;
      resetInlineStyles();
      applyDomState(openId);
    }

    if (resizeTimer !== null) {
      window.clearTimeout(resizeTimer);
    }
    resizeTimer = window.setTimeout(() => {
      resizeTimer = null;
      ScrollTrigger.refresh();
    }, 160);
  };

  window.addEventListener('resize', onResize, { passive: true });
  listeners.push(() => window.removeEventListener('resize', onResize));

  cleanupFn = () => {
    clearHoverTimer();
    clearLeaveTimer();
    if (resizeTimer !== null) {
      window.clearTimeout(resizeTimer);
      resizeTimer = null;
    }
    activeFlip?.kill();
    activeTextTl?.kill();
    activeFlip = null;
    activeTextTl = null;
    resetInlineStyles();
    listeners.forEach((off) => off());
  };
}

export function destroyTeamSection(): void {
  cleanupFn?.();
  cleanupFn = null;
}
