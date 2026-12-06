import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { DeviceInfo } from '../core/device';
import { qs, qsa } from '../utils/dom';

gsap.registerPlugin(ScrollTrigger);

export interface TeamContext {
  device: DeviceInfo;
}

let trigger: ScrollTrigger | null = null;
let tween: gsap.core.Tween | null = null;

export function init(ctx: TeamContext): void {
  destroy();

  const list = qs<HTMLElement>('[data-mount="team-list"]');
  if (!list || ctx.device.reducedMotion) return;

  const rows = qsa<HTMLElement>('.team-row', list);
  if (rows.length === 0) return;

  if (list.getBoundingClientRect().top <= window.innerHeight * 0.94) {
    return;
  }

  gsap.set(rows, { opacity: 0, y: 14 });

  let played = false;
  const play = (): void => {
    if (played) return;
    played = true;
    tween = gsap.to(rows, {
      opacity: 1,
      y: 0,
      duration: 0.85,
      stagger: 0.1,
      ease: 'power3.out',
      clearProps: 'opacity,transform',
    });
  };

  trigger = ScrollTrigger.create({
    trigger: list,
    start: 'top 94%',
    once: true,
    onEnter: play,
    onEnterBack: play,
  });
}

export function destroy(): void {
  trigger?.kill();
  trigger = null;
  tween?.kill();
  tween = null;
}
