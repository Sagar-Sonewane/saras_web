import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { DeviceInfo } from './device';
import { qsa } from '../utils/dom';

gsap.registerPlugin(ScrollTrigger);

export interface ThemeContext {
  device: DeviceInfo;
}

const SURFACE_COLORS = {
  ink: '#0E0D14',
  paper: '#F4F0E8',
} as const;

type Surface = keyof typeof SURFACE_COLORS;

let triggers: ScrollTrigger[] = [];

function applyBodySurface(surface: Surface, immediate: boolean): void {
  const color = SURFACE_COLORS[surface];
  document.documentElement.dataset.activeSurface = surface;

  if (immediate) {
    gsap.set(document.body, { backgroundColor: color });
  } else {
    gsap.to(document.body, {
      backgroundColor: color,
      duration: 0.75,
      ease: 'power3.inOut',
      overwrite: 'auto',
    });
  }
}

export function init(ctx: ThemeContext): void {
  destroy();

  const sections = qsa<HTMLElement>('main > section[data-surface]');
  if (sections.length === 0) return;

  if (ctx.device.reducedMotion) {
    document.documentElement.classList.remove('has-theme-wipe');
    return;
  }

  document.documentElement.classList.add('has-theme-wipe');
  applyBodySurface('ink', true);

  sections.forEach((section, index) => {
    const surface = section.dataset.surface as Surface | undefined;
    if (!surface || !(surface in SURFACE_COLORS)) return;

    const prevSurface =
      index > 0
        ? ((sections[index - 1].dataset.surface as Surface | undefined) ??
          'ink')
        : 'ink';

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top 62%',
      end: 'bottom 62%',
      onEnter: () => applyBodySurface(surface, false),
      onEnterBack: () => applyBodySurface(surface, false),
      onLeaveBack: () => {
        if (index > 0) {
          applyBodySurface(prevSurface, false);
        }
      },
    });
    triggers.push(trigger);
  });
}

export function destroy(): void {
  triggers.forEach((t) => t.kill());
  triggers = [];
  document.documentElement.classList.remove('has-theme-wipe');
  gsap.killTweensOf(document.body);
}
