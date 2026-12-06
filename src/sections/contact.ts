import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { SiteContent } from '../content/site';
import type { DeviceInfo } from '../core/device';
import * as form from '../components/form';
import type { SceneHandle } from '../webgl/scene';
import { qs } from '../utils/dom';

gsap.registerPlugin(ScrollTrigger);

export interface ContactContext {
  device: DeviceInfo;
  content: SiteContent;
  scene: SceneHandle;
}

let trigger: ScrollTrigger | null = null;

export function init(ctx: ContactContext): void {
  destroy();

  form.init({ content: ctx.content });

  const section = qs<HTMLElement>('#contact');
  if (!section || ctx.device.reducedMotion) return;

  trigger = ScrollTrigger.create({
    trigger: section,
    start: 'top 82%',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => {
      // Ease bookend sphere into place as Contact enters
      const eased = Math.min(1, self.progress * 1.4);
      ctx.scene.setBookendProgress(eased);
    },
    onLeaveBack: () => {
      ctx.scene.setBookendProgress(0);
    },
  });
}

export function destroy(): void {
  trigger?.kill();
  trigger = null;
  form.destroy();
}
