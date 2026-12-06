import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import type { DeviceInfo } from '../core/device';
import { qs, qsa } from '../utils/dom';

gsap.registerPlugin(ScrollTrigger, SplitText);

export interface SplitRevealContext {
  device: DeviceInfo;
}

let splits: SplitText[] = [];
let triggers: ScrollTrigger[] = [];
let tweens: gsap.core.Tween[] = [];

const INTRO_TEXT_SELECTORS = [
  '.academy-intro',
  '.work-intro',
  '.team-intro',
  '.contact-sub',
].join(', ');

export function init(ctx: SplitRevealContext): void {
  destroy();

  if (ctx.device.reducedMotion) return;

  const sections = qsa<HTMLElement>('main > section:not(#hero)');
  if (sections.length === 0) return;

  const thresholdY = (): number => window.innerHeight * 0.94;

  sections.forEach((section) => {
    const label = qs<HTMLElement>('.section-label', section);
    const heading = qs<HTMLElement>('h2', section);
    const intro = qs<HTMLElement>(INTRO_TEXT_SELECTORS, section);
    const triggerEl = heading ?? label ?? section;

    let split: SplitText | null = null;
    if (heading) {
      split = SplitText.create(heading, {
        type: 'lines',
        mask: 'lines',
      });
      splits.push(split);
      split.masks.forEach((mask) => {
        mask.classList.add('split-mask');
      });
    }

    const lineTargets = split?.lines ?? [];
    const plainTargets = [label, intro].filter(
      (el): el is HTMLElement => el !== null,
    );

    const alreadyVisible =
      triggerEl.getBoundingClientRect().top <= thresholdY();

    if (alreadyVisible) {
      split?.masks.forEach((mask) => mask.classList.add('is-open'));
      return;
    }

    if (lineTargets.length > 0) {
      gsap.set(lineTargets, { opacity: 0, y: 18 });
    }
    if (plainTargets.length > 0) {
      gsap.set(plainTargets, { opacity: 0, y: 12 });
    }

    let played = false;
    const play = (): void => {
      if (played) return;
      played = true;

      if (label) {
        tweens.push(
          gsap.to(label, {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: 'power3.out',
            clearProps: 'opacity,transform',
          }),
        );
      }

      if (lineTargets.length > 0) {
        tweens.push(
          gsap.to(lineTargets, {
            opacity: 1,
            y: 0,
            duration: 0.95,
            stagger: 0.08,
            delay: label ? 0.06 : 0,
            ease: 'power3.out',
            clearProps: 'opacity,transform',
            onComplete: () => {
              split?.masks.forEach((mask) => {
                mask.classList.add('is-open');
              });
            },
          }),
        );
      }

      if (intro) {
        tweens.push(
          gsap.to(intro, {
            opacity: 1,
            y: 0,
            duration: 0.9,
            delay: 0.16,
            ease: 'power3.out',
            clearProps: 'opacity,transform',
          }),
        );
      }
    };

    const trigger = ScrollTrigger.create({
      trigger: triggerEl,
      start: 'top 94%',
      once: true,
      onEnter: play,
      onEnterBack: play,
    });
    triggers.push(trigger);
  });
}

export function destroy(): void {
  triggers.forEach((t) => t.kill());
  triggers = [];
  tweens.forEach((t) => t.kill());
  tweens = [];
  splits.forEach((s) => {
    gsap.set(s.lines, { clearProps: 'opacity,transform' });
    s.revert();
  });
  splits = [];
}
