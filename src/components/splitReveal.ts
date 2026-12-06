import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import type { DeviceInfo } from '../core/device';
import { qsa } from '../utils/dom';

gsap.registerPlugin(ScrollTrigger, SplitText);

export interface SplitRevealContext {
  device: DeviceInfo;
}

let splits: SplitText[] = [];
let triggers: ScrollTrigger[] = [];

export function init(ctx: SplitRevealContext): void {
  destroy();

  const headings = qsa<HTMLElement>('main > section:not(#hero) h2');
  if (headings.length === 0 || ctx.device.reducedMotion) return;

  headings.forEach((heading) => {
    const split = SplitText.create(heading, {
      type: 'lines',
      mask: 'lines',
    });
    splits.push(split);

    if (split.lines.length === 0) return;

    gsap.set(split.lines, { yPercent: 110 });

    const tween = gsap.to(split.lines, {
      yPercent: 0,
      duration: 1.0,
      stagger: 0.08,
      ease: 'expo.out',
      paused: true,
    });

    const trigger = ScrollTrigger.create({
      trigger: heading,
      start: 'top 86%',
      once: true,
      onEnter: () => {
        tween.play();
      },
    });
    triggers.push(trigger);
  });
}

export function destroy(): void {
  triggers.forEach((t) => t.kill());
  triggers = [];
  splits.forEach((s) => s.revert());
  splits = [];
}
