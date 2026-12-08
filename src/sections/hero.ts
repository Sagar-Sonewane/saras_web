import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { SiteContent } from '../content/site';
import type { DeviceInfo } from '../core/device';
import type { PointerController } from '../core/pointer';
import type { SceneHandle } from '../webgl/scene';
import {
  maskRise,
  scramble,
  type TextFxHandle,
} from '../components/textMotion';
import {
  HERO_INTRO,
  scaleDistance,
  scaleDuration,
} from '../components/motionConfig';
import { findElByCopy, qs, qsa } from '../utils/dom';

gsap.registerPlugin(ScrollTrigger);

export interface HeroController {
  playIntro: () => void;
  destroy: () => void;
}

function distToRect(x: number, y: number, rect: DOMRect): number {
  const dx = Math.max(rect.left - x, 0, x - rect.right);
  const dy = Math.max(rect.top - y, 0, y - rect.bottom);
  return Math.hypot(dx, dy);
}

export function initHero(
  device: DeviceInfo,
  pointer: PointerController,
  scene: SceneHandle,
  content: SiteContent,
): HeroController {
  const hero = qs<HTMLElement>('#hero');
  const heroRoot = hero ?? document;

  const plainHeadline = content.hero.headline.replace(/\*/g, '');
  const eyebrowWrap = qs<HTMLElement>('.hero-eyebrow', heroRoot);
  const eyebrowText =
    findElByCopy<HTMLElement>(heroRoot, 'span', content.hero.eyebrow) ??
    qs<HTMLElement>('[data-copy="hero.eyebrow"]', heroRoot);
  const headline =
    findElByCopy<HTMLElement>(heroRoot, 'h1', plainHeadline) ??
    qs<HTMLElement>('.hero-headline', heroRoot);
  const sub = qs<HTMLElement>('.hero-sub', heroRoot);
  const actions = qs<HTMLElement>('.hero-actions', heroRoot);
  const ctaEls = actions ? qsa<HTMLElement>('a, button', actions) : [];
  const bottom = qs<HTMLElement>('.hero-bottom', heroRoot);
  const sphereEl = qs<HTMLElement>('[data-mount="hero-sphere"]', heroRoot);
  const calloutsWrap = qs<HTMLElement>(
    '[data-mount="hero-callouts"]',
    heroRoot,
  );
  const callouts = qsa<HTMLAnchorElement>('.hero-callout', heroRoot);
  const hint = qs<HTMLElement>('[data-mount="hero-hint"]', heroRoot);

  const syncCalloutsDispersion = (progress: number): void => {
    const fade = 1 - Math.min(1, Math.max(0, progress * 1.15));
    const isHidden = fade <= 0.02;
    if (calloutsWrap) {
      calloutsWrap.style.opacity = String(fade);
      calloutsWrap.style.visibility = isHidden ? 'hidden' : 'visible';
    }
    for (const c of callouts) {
      c.style.pointerEvents = isHidden ? 'none' : '';
      if (isHidden) {
        c.tabIndex = -1;
        c.setAttribute('aria-hidden', 'true');
      } else {
        c.removeAttribute('tabindex');
        c.removeAttribute('aria-hidden');
      }
    }
  };

  if (eyebrowText) eyebrowText.dataset.fx = 'scramble';
  if (headline) headline.dataset.fx = 'mask';

  let eyebrowFx: TextFxHandle | null = null;
  let headlineFx: TextFxHandle | null = null;
  let introTl: gsap.core.Timeline | null = null;
  let hintTl: gsap.core.Timeline | null = null;
  let scrollTrigger: ScrollTrigger | null = null;
  let unsubTap: (() => void) | null = null;
  let cancelHintListener: (() => void) | null = null;
  let cleanupProximity: (() => void) | null = null;
  let userInteracted = false;

  const isHeroAboveViewport = (): boolean =>
    Boolean(hero && hero.getBoundingClientRect().bottom <= 0);

  if (!device.reducedMotion && !isHeroAboveViewport()) {
    gsap.set([eyebrowWrap, headline], { opacity: 0 });
    if (sub) gsap.set(sub, { opacity: 0, y: scaleDistance(HERO_INTRO.subY) });
    if (ctaEls.length > 0) {
      gsap.set(ctaEls, { opacity: 0, y: scaleDistance(HERO_INTRO.ctaY) });
    }
    if (bottom) gsap.set(bottom, { opacity: 0 });
    if (callouts.length > 0) {
      gsap.set(callouts, {
        opacity: 0,
        y: scaleDistance(HERO_INTRO.calloutsY),
      });
    }
    scene.setIntroState(0, HERO_INTRO.sphereInitialScale);
  } else {
    scene.setIntroState(1, 1);
  }

  // Click / tap shockwave mapped to the sphere canvas coordinate box
  unsubTap = pointer.onTap((state) => {
    if (!hero || !sphereEl) return;
    const heroRect = hero.getBoundingClientRect();
    if (heroRect.bottom > 0 && heroRect.top < window.innerHeight) {
      const rect = sphereEl.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      const ndcX = ((state.x - rect.left) / w) * 2 - 1;
      const ndcY = -((state.y - rect.top) / h) * 2 + 1;
      scene.triggerShockwave(ndcX, ndcY);
    }
  });

  // Brighten sphere callouts when pointer approaches a callout dot or label
  if (hero && callouts.length > 0 && device.hoverCapable) {
    const onHeroPointerMove = (e: PointerEvent): void => {
      if (e.pointerType === 'touch') return;
      for (const callout of callouts) {
        const dotEl = callout.querySelector<HTMLElement>('.hero-callout__dot');
        const labelEl = callout.querySelector<HTMLElement>(
          '.hero-callout__label',
        );
        const dotNear = dotEl
          ? distToRect(e.clientX, e.clientY, dotEl.getBoundingClientRect()) <=
            90
          : false;
        const labelNear = labelEl
          ? distToRect(e.clientX, e.clientY, labelEl.getBoundingClientRect()) <=
            72
          : false;
        callout.classList.toggle('is-near', dotNear || labelNear);
      }
    };

    const onHeroPointerLeave = (): void => {
      callouts.forEach((c) => c.classList.remove('is-near'));
    };

    hero.addEventListener('pointermove', onHeroPointerMove, { passive: true });
    hero.addEventListener('pointerleave', onHeroPointerLeave, {
      passive: true,
    });
    cleanupProximity = () => {
      hero.removeEventListener('pointermove', onHeroPointerMove);
      hero.removeEventListener('pointerleave', onHeroPointerLeave);
    };
  }

  // Scroll dispersion out of the hero
  if (hero && !device.reducedMotion) {
    scrollTrigger = ScrollTrigger.create({
      trigger: hero,
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => {
        scene.setScrollDispersion(self.progress);
        syncCalloutsDispersion(self.progress);
      },
    });
    syncCalloutsDispersion(scrollTrigger.progress);
  } else if (hero && device.reducedMotion) {
    scrollTrigger = ScrollTrigger.create({
      trigger: hero,
      start: 'top top',
      end: 'bottom top',
      onUpdate: (self) => {
        syncCalloutsDispersion(self.progress > 0.85 ? 1 : 0);
      },
    });
    syncCalloutsDispersion(scrollTrigger.progress > 0.85 ? 1 : 0);
  }

  const dismissHint = (): void => {
    userInteracted = true;
    hintTl?.kill();
    hintTl = null;
    if (hint) {
      gsap.to(hint, {
        opacity: 0,
        duration: scaleDuration(HERO_INTRO.hintDismissFade),
        ease: 'power2.out',
        overwrite: true,
      });
    }
    cancelHintListener?.();
  };

  if (!device.reducedMotion && hint) {
    window.addEventListener('pointermove', dismissHint, {
      once: true,
      passive: true,
    });
    window.addEventListener('pointerdown', dismissHint, {
      once: true,
      passive: true,
    });
    window.addEventListener('touchstart', dismissHint, {
      once: true,
      passive: true,
    });
    cancelHintListener = () => {
      window.removeEventListener('pointermove', dismissHint);
      window.removeEventListener('pointerdown', dismissHint);
      window.removeEventListener('touchstart', dismissHint);
      cancelHintListener = null;
    };
  }

  const playIntro = (): void => {
    if (device.reducedMotion || isHeroAboveViewport()) {
      eyebrowFx?.snapToFinal?.();
      headlineFx?.snapToFinal?.();
      if (eyebrowText) eyebrowText.dataset.fxPlayed = 'true';
      if (headline) headline.dataset.fxPlayed = 'true';
      gsap.set([eyebrowWrap, headline, sub, ...ctaEls, bottom, ...callouts], {
        clearProps: 'opacity,transform',
      });
      scene.setIntroState(1, 1);
      return;
    }

    gsap.set([eyebrowWrap, headline], { clearProps: 'opacity' });

    if (eyebrowText) {
      eyebrowFx = scramble(eyebrowText, {
        reducedMotion: device.reducedMotion,
        paused: true,
      });
    }
    if (headline) {
      headlineFx = maskRise(headline, {
        reducedMotion: device.reducedMotion,
        paused: true,
        italicLast: true,
      });
    }

    const sphereProxy = { opacity: 0, scale: 0.9 };
    const sphereDuration = scaleDuration(HERO_INTRO.sphereDuration);

    introTl = gsap.timeline({
      onComplete: () => {
        if (!hint || userInteracted) return;
        hintTl = gsap.timeline();
        hintTl
          .to(hint, {
            opacity: 0.78,
            duration: scaleDuration(HERO_INTRO.hintFadeIn),
            ease: 'power2.out',
          })
          .to(
            hint,
            {
              opacity: 0,
              duration: scaleDuration(HERO_INTRO.hintFadeOut),
              ease: 'power2.in',
            },
            `+=${HERO_INTRO.hintHold}`,
          );
      },
    });

    // Sphere intro remains independent
    introTl.to(
      sphereProxy,
      {
        opacity: 1,
        scale: 1,
        duration: sphereDuration,
        ease: 'expo.out',
        onUpdate: () => {
          scene.setIntroState(sphereProxy.opacity, sphereProxy.scale);
        },
      },
      0,
    );

    // 0.00s eyebrow scramble
    if (eyebrowFx?.timeline) {
      eyebrowFx.timeline.paused(false);
      introTl.add(eyebrowFx.timeline, scaleDuration(HERO_INTRO.eyebrowAt));
    }

    // 0.10s H1 mask rise by word (italic "works," last)
    if (headlineFx?.timeline) {
      headlineFx.timeline.paused(false);
      introTl.add(headlineFx.timeline, scaleDuration(HERO_INTRO.headlineAt));
    }

    // 0.80s sub-copy fades up
    if (sub) {
      introTl.to(
        sub,
        {
          opacity: 1,
          y: 0,
          duration: scaleDuration(HERO_INTRO.subDuration),
          ease: 'expo.out',
          clearProps: 'opacity,transform',
        },
        scaleDuration(HERO_INTRO.subAt),
      );
    }

    // 0.95s both CTAs fade up, 0.08s apart
    if (ctaEls.length > 0) {
      introTl.to(
        ctaEls,
        {
          opacity: 1,
          y: 0,
          duration: scaleDuration(HERO_INTRO.ctaDuration),
          stagger: scaleDuration(HERO_INTRO.ctaStagger),
          ease: 'expo.out',
          clearProps: 'opacity,transform',
        },
        scaleDuration(HERO_INTRO.ctaAt),
      );
    }

    if (bottom) {
      introTl.to(
        bottom,
        {
          opacity: 1,
          duration: scaleDuration(HERO_INTRO.bottomDuration),
          ease: 'power2.out',
          clearProps: 'opacity',
        },
        scaleDuration(HERO_INTRO.bottomAt),
      );
    }

    // Callouts fade in 0.4s after sphere intro completes, 0.1s apart
    if (callouts.length > 0) {
      introTl.to(
        callouts,
        {
          opacity: 1,
          y: 0,
          duration: scaleDuration(HERO_INTRO.calloutsDuration),
          stagger: scaleDuration(HERO_INTRO.calloutsStagger),
          ease: 'power2.out',
          clearProps: 'opacity,transform',
        },
        sphereDuration + scaleDuration(HERO_INTRO.calloutsPostSphereDelay),
      );
    }
  };

  return {
    playIntro,
    destroy: () => {
      introTl?.kill();
      hintTl?.kill();
      scrollTrigger?.kill();
      eyebrowFx?.destroy();
      headlineFx?.destroy();
      unsubTap?.();
      cancelHintListener?.();
      cleanupProximity?.();
    },
  };
}
