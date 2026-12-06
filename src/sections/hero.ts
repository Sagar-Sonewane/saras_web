import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import type { DeviceInfo } from '../core/device';
import type { PointerController } from '../core/pointer';
import type { SceneHandle } from '../webgl/scene';
import { initMarquee } from '../components/marquee';
import { qs } from '../utils/dom';

gsap.registerPlugin(ScrollTrigger, SplitText);

export interface HeroController {
  playIntro: () => void;
  destroy: () => void;
}

export function initHero(
  device: DeviceInfo,
  pointer: PointerController,
  scene: SceneHandle,
): HeroController {
  const hero = qs<HTMLElement>('#hero');
  const eyebrow = qs<HTMLElement>('.hero-eyebrow', hero ?? document);
  const headline = qs<HTMLElement>('.hero-headline', hero ?? document);
  const sub = qs<HTMLElement>('.hero-sub', hero ?? document);
  const actions = qs<HTMLElement>('.hero-actions', hero ?? document);
  const bottom = qs<HTMLElement>('.hero-bottom', hero ?? document);
  const hint = qs<HTMLElement>('.hero-hint', hero ?? document);
  const marquee = initMarquee(device, hero ?? document);

  let split: SplitText | null = null;
  let introTl: gsap.core.Timeline | null = null;
  let hintTl: gsap.core.Timeline | null = null;
  let scrollTrigger: ScrollTrigger | null = null;
  let unsubTap: (() => void) | null = null;
  let cancelHintListener: (() => void) | null = null;

  if (!device.reducedMotion) {
    gsap.set([eyebrow, sub, actions, bottom], { opacity: 0, y: 20 });
    scene.setIntroState(0, 0.92);
  } else {
    scene.setIntroState(1, 1);
  }

  // Click / tap shockwave on sphere
  unsubTap = pointer.onTap((state) => {
    if (!hero) return;
    const rect = hero.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < window.innerHeight) {
      scene.triggerShockwave(state.ndcX, state.ndcY);
    }
  });

  // Scroll dispersion out of the hero
  if (hero && !device.reducedMotion) {
    scrollTrigger = ScrollTrigger.create({
      trigger: hero,
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => {
        scene.setScrollDispersion(self.progress);
      },
    });
  }

  const playIntro = (): void => {
    if (device.reducedMotion) {
      gsap.set([eyebrow, headline, sub, actions, bottom], {
        clearProps: 'opacity,transform',
      });
      scene.setIntroState(1, 1);
      return;
    }

    if (headline) {
      split = SplitText.create(headline, {
        type: 'lines',
        mask: 'lines',
      });
      split.masks.forEach((mask) => {
        mask.classList.add('split-mask');
      });
      gsap.set(split.lines, { yPercent: 110 });
    }

    const sphereProxy = { opacity: 0, scale: 0.9 };

    introTl = gsap.timeline({
      onComplete: () => {
        if (!hint) return;
        hintTl = gsap.timeline();
        hintTl
          .to(hint, { opacity: 0.85, duration: 0.6, ease: 'power2.out' })
          .to(hint, { opacity: 0, duration: 0.8, ease: 'power2.in' }, '+=2.6');

        const dismissHint = (): void => {
          hintTl?.kill();
          gsap.to(hint, { opacity: 0, duration: 0.35, overwrite: true });
          cancelHintListener?.();
        };

        window.addEventListener('pointermove', dismissHint, {
          once: true,
          passive: true,
        });
        window.addEventListener('scroll', dismissHint, {
          once: true,
          passive: true,
        });
        cancelHintListener = () => {
          window.removeEventListener('pointermove', dismissHint);
          window.removeEventListener('scroll', dismissHint);
          cancelHintListener = null;
        };
      },
    });

    introTl.to(
      sphereProxy,
      {
        opacity: 1,
        scale: 1,
        duration: 1.2,
        ease: 'expo.out',
        onUpdate: () => {
          scene.setIntroState(sphereProxy.opacity, sphereProxy.scale);
        },
      },
      0,
    );

    if (eyebrow) {
      introTl.to(
        eyebrow,
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'expo.out',
          clearProps: 'opacity,transform',
        },
        0.05,
      );
    }

    if (split && split.lines.length > 0) {
      introTl.to(
        split.lines,
        {
          yPercent: 0,
          duration: 1.0,
          stagger: 0.08,
          ease: 'expo.out',
          clearProps: 'transform',
          onComplete: () => {
            split?.masks.forEach((mask) => {
              mask.classList.add('is-open');
            });
          },
        },
        0.12,
      );
    }

    if (sub) {
      introTl.to(
        sub,
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'expo.out',
          clearProps: 'opacity,transform',
        },
        0.28,
      );
    }

    if (actions) {
      introTl.to(
        actions,
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'expo.out',
          clearProps: 'opacity,transform',
        },
        0.36,
      );
    }

    if (bottom) {
      introTl.to(
        bottom,
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power2.out',
          clearProps: 'opacity,transform',
        },
        0.45,
      );
    }
  };

  return {
    playIntro,
    destroy: () => {
      marquee.destroy();
      introTl?.kill();
      hintTl?.kill();
      scrollTrigger?.kill();
      split?.revert();
      unsubTap?.();
      cancelHintListener?.();
    },
  };
}
