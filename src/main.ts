import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';

import 'lenis/dist/lenis.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/sections.css';

import { siteContent } from './content/site';
import { hydrateSiteContent } from './content/hydrate';
import { detectDevice } from './core/device';
import { initMotion } from './core/motion';
import { createPointer } from './core/pointer';
import * as theme from './core/theme';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as nav from './components/nav';
import * as copyEmail from './components/copyEmail';
import * as magnetic from './components/magnetic';
import * as splitReveal from './components/splitReveal';
import {
  runPreloader,
  destroy as destroyPreloader,
} from './components/preloader';
import { initHero, type HeroController } from './sections/hero';
import * as services from './sections/services';
import * as processSection from './sections/process';
import * as academy from './sections/academy';
import * as work from './sections/work';
import * as team from './sections/team';
import * as contact from './sections/contact';
import { qs } from './utils/dom';
import type { SceneHandle } from './webgl/scene';

let destroyApp: (() => void) | null = null;

async function boot(): Promise<void> {
  const device = detectDevice();
  hydrateSiteContent(siteContent);

  const pointer = createPointer();
  let scene: SceneHandle | null = null;
  let introCompleted = false;

  const motion = initMotion({
    reducedMotion: device.reducedMotion,
    onFrame: (_time, deltaMs) => {
      const dtSeconds = deltaMs / 1000;
      pointer.update(dtSeconds);
      scene?.renderFrame(dtSeconds, pointer.state, motion.lenis?.velocity ?? 0);
    },
  });

  theme.init({ device });
  nav.init({ lenis: motion.lenis, content: siteContent });
  copyEmail.init({ content: siteContent });
  magnetic.init();

  const sphereContainer = qs<HTMLElement>('[data-mount="hero-sphere"]');

  // Proxy SceneHandle so hero and contact bind immediately while WebGL loads after first paint
  const sceneProxy: SceneHandle = {
    get sphere() {
      return scene?.sphere ?? null;
    },
    renderFrame: (dt, ptr, vel) => scene?.renderFrame(dt, ptr, vel),
    triggerShockwave: (x, y) => scene?.triggerShockwave(x, y),
    setIntroState: (opacity, scale) => scene?.setIntroState(opacity, scale),
    setScrollDispersion: (p) => scene?.setScrollDispersion(p),
    setBookendProgress: (p) => scene?.setBookendProgress(p),
    destroy: () => scene?.destroy(),
  };

  const hero: HeroController = initHero(device, pointer, sceneProxy);
  services.init({ device, content: siteContent });
  processSection.init({ device, content: siteContent });
  academy.init({ device, content: siteContent });
  work.init();
  team.init({ device });
  contact.init({ device, content: siteContent, scene: sceneProxy });

  const readyPromise = (async () => {
    const [{ createSphereScene }] = await Promise.all([
      import('./webgl/scene'),
      document.fonts.ready,
    ]);

    if (sphereContainer) {
      scene = createSphereScene(sphereContainer, device);
      if (device.reducedMotion || introCompleted) {
        scene.setIntroState(1, 1);
      } else {
        scene.setIntroState(0, 0.9);
      }
    }
  })();

  await runPreloader(device, readyPromise);
  introCompleted = true;
  splitReveal.init({ device });
  ScrollTrigger.refresh();
  hero.playIntro();

  destroyApp = () => {
    destroyPreloader();
    splitReveal.destroy();
    contact.destroy();
    team.destroy();
    work.destroy();
    academy.destroy();
    processSection.destroy();
    services.destroy();
    hero.destroy();
    scene?.destroy();
    magnetic.destroy();
    copyEmail.destroy();
    nav.destroy();
    theme.destroy();
    pointer.destroy();
    motion.destroy();
  };
}

void boot();

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    destroyApp?.();
    destroyApp = null;
  });
}
