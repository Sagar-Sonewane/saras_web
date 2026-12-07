import gsap from 'gsap';
import Flip from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { SiteContent } from '../content/site';
import type { DeviceInfo } from '../core/device';
import { findElByCopy, qs, qsa } from '../utils/dom';

gsap.registerPlugin(Flip, ScrollTrigger);

export interface TeamContext {
  device: DeviceInfo;
  content: SiteContent;
}

const HOVER_INTENT_MS = 200;
const LEAVE_GRACE_MS = 350;
const POINTER_MOVE_THRESHOLD_PX = 2;

let cleanupFn: (() => void) | null = null;

export function init(ctx: TeamContext): void {
  destroy();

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
  if (items.length === 0) return;

  const flipTargets: HTMLElement[] = [...items, ...mediaEls];

  // All rows start collapsed on load on every viewport size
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
        'transform,width,height,top,left,right,bottom,borderRadius,position,zIndex',
    });
    for (const item of items) {
      item.classList.remove('is-animating');
      const clearNodes = [
        qs<HTMLElement>('.team-collapsed-head', item),
        qs<HTMLElement>('.team-expanded-kicker', item),
        qs<HTMLElement>('.team-expanded-head', item),
        ...qsa<HTMLElement>('.team-details > *', item),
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

    const state = Flip.getState(flipTargets, { props: 'borderRadius' });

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
      const prevCollapsed = qs<HTMLElement>('.team-collapsed-head', prevItem);
      if (prevCollapsed) {
        gsap.set(prevCollapsed, { opacity: 0 });
        textTl.to(
          prevCollapsed,
          {
            opacity: 1,
            duration: 0.24,
            ease: 'power2.out',
            clearProps: 'opacity',
          },
          0.12,
        );
      }
    }

    if (nextItem) {
      const nextCollapsed = qs<HTMLElement>('.team-collapsed-head', nextItem);
      const nextKicker = qs<HTMLElement>('.team-expanded-kicker', nextItem);
      const nextHead = qs<HTMLElement>('.team-expanded-head', nextItem);
      const nextDetails = qsa<HTMLElement>('.team-details > *', nextItem);

      if (nextCollapsed) {
        gsap.set(nextCollapsed, {
          opacity: 1,
          visibility: 'visible',
        });
        textTl.to(
          nextCollapsed,
          {
            opacity: 0,
            duration: 0.18,
            ease: 'power2.out',
            clearProps: 'opacity,visibility',
          },
          0,
        );
      }

      const headerFadeTargets = [nextKicker, nextHead].filter(
        (el): el is HTMLElement => el !== null,
      );
      if (headerFadeTargets.length > 0) {
        gsap.set(headerFadeTargets, { opacity: 0 });
        textTl.to(
          headerFadeTargets,
          {
            opacity: 1,
            duration: 0.26,
            ease: 'power2.out',
            clearProps: 'opacity',
          },
          0.06,
        );
      }

      if (nextDetails.length > 0) {
        gsap.set(nextDetails, { opacity: 0, y: 14 });
        textTl.to(
          nextDetails,
          {
            opacity: 1,
            y: 0,
            duration: 0.34,
            stagger: 0.04,
            ease: 'power3.out',
            clearProps: 'opacity,transform',
          },
          0.18,
        );
      }
    }

    activeTextTl = textTl;

    activeFlip = Flip.from(state, {
      duration: 0.6,
      ease: 'power3.inOut',
      scale: false,
      nested: true,
      prune: true,
      onComplete: () => {
        activeFlip = null;
        gsap.set(flipTargets, {
          clearProps:
            'transform,width,height,top,left,right,bottom,borderRadius,position,zIndex',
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

export function destroy(): void {
  cleanupFn?.();
  cleanupFn = null;
}
