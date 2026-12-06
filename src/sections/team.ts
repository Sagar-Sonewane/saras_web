import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { DeviceInfo } from '../core/device';
import { qs, qsa } from '../utils/dom';

gsap.registerPlugin(ScrollTrigger);

export interface TeamContext {
  device: DeviceInfo;
}

let trigger: ScrollTrigger | null = null;

export function init(ctx: TeamContext): void {
  destroy();

  const list = qs<HTMLElement>('[data-mount="team-list"]');
  if (!list || ctx.device.reducedMotion) return;

  const rows = qsa<HTMLElement>('.team-row', list);
  if (rows.length === 0) return;

  gsap.set(rows, { opacity: 0, y: 16 });

  trigger = ScrollTrigger.create({
    trigger: list,
    start: 'top 86%',
    once: true,
    onEnter: () => {
      gsap.to(rows, {
        opacity: 1,
        y: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'expo.out',
      });
    },
  });
}

export function destroy(): void {
  trigger?.kill();
  trigger = null;
}
