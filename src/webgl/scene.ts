import { MathUtils, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import type { DeviceInfo } from '../core/device';
import type { PointerState } from '../core/pointer';
import { ParticleSphere } from './ParticleSphere';
import { initSphereFallback, type FallbackHandle } from './fallback';

export interface SceneHandle {
  readonly sphere: ParticleSphere | null;
  renderFrame: (
    dtSeconds: number,
    pointer: PointerState,
    scrollVelocity: number,
  ) => void;
  triggerShockwave: (ndcX: number, ndcY: number) => void;
  setIntroState: (opacity: number, scale: number) => void;
  setScrollDispersion: (progress: number) => void;
  destroy: () => void;
}

export function createSphereScene(
  container: HTMLElement,
  device: DeviceInfo,
): SceneHandle {
  if (device.useStaticFallback) {
    const fallback = initSphereFallback(container);
    return {
      sphere: null,
      renderFrame: () => {},
      triggerShockwave: () => {},
      setIntroState: () => {},
      setScrollDispersion: () => {},
      destroy: () => fallback.destroy(),
    };
  }

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({
      alpha: true,
      antialias: false,
      powerPreference: 'high-performance',
    });
  } catch {
    const fallback = initSphereFallback(container);
    return {
      sphere: null,
      renderFrame: () => {},
      triggerShockwave: () => {},
      setIntroState: () => {},
      setScrollDispersion: () => {},
      destroy: () => fallback.destroy(),
    };
  }

  const canvas = renderer.domElement;
  canvas.className = 'hero-canvas__surface';
  canvas.setAttribute('aria-hidden', 'true');
  container.textContent = '';
  container.append(canvas);

  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(device.pixelRatio);

  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 5);

  const sphere = new ParticleSphere(
    device.particleCount,
    device.pixelRatio,
    device.reducedMotion,
  );
  scene.add(sphere.group);

  let isHeroVisible = true;
  let isTabVisible = !document.hidden;
  let contextLost = false;
  let degradedToFallback = false;
  let lowFpsSeconds = 0;
  let fallbackHandle: FallbackHandle | null = null;
  let needsStaticRender = true;

  const resize = (): void => {
    if (contextLost || degradedToFallback) return;
    const rect = container.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    const isMobile = window.innerWidth <= 860;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    sphere.setPixelRatio(dpr);

    const vFovRad = MathUtils.degToRad(camera.fov);
    const visibleHeight = 2 * Math.tan(vFovRad / 2) * camera.position.z;
    const visibleWidth = visibleHeight * camera.aspect;
    sphere.setLayout(visibleWidth, visibleHeight, isMobile);

    needsStaticRender = true;
  };

  resize();

  const ro = new ResizeObserver(() => {
    resize();
  });
  ro.observe(container);

  const heroEl = document.getElementById('hero') ?? container;

  const io = new IntersectionObserver(
    (entries) => {
      isHeroVisible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.01 },
  );
  io.observe(heroEl);

  const onVisibilityChange = (): void => {
    isTabVisible = !document.hidden;
    if (isTabVisible) {
      needsStaticRender = true;
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  const onContextLost = (event: Event): void => {
    event.preventDefault();
    contextLost = true;
    fallbackHandle = initSphereFallback(container);
  };

  const onContextRestored = (): void => {
    contextLost = false;
    fallbackHandle?.destroy();
    fallbackHandle = null;
    if (!canvas.isConnected) {
      container.textContent = '';
      container.append(canvas);
    }
    resize();
  };

  canvas.addEventListener('webglcontextlost', onContextLost);
  canvas.addEventListener('webglcontextrestored', onContextRestored);

  // Render initial static frame right away
  renderer.render(scene, camera);
  needsStaticRender = false;

  return {
    sphere,
    renderFrame(
      dtSeconds: number,
      pointer: PointerState,
      scrollVelocity: number,
    ): void {
      if (
        contextLost ||
        degradedToFallback ||
        !isHeroVisible ||
        !isTabVisible
      ) {
        return;
      }

      if (device.reducedMotion) {
        if (needsStaticRender) {
          renderer.render(scene, camera);
          needsStaticRender = false;
        }
        return;
      }

      // Swap to static fallback if measured FPS drops below 30 fps for 2 seconds
      if (dtSeconds > 1 / 30 && dtSeconds < 0.25) {
        lowFpsSeconds += dtSeconds;
        if (lowFpsSeconds >= 2) {
          degradedToFallback = true;
          ro.disconnect();
          io.disconnect();
          document.removeEventListener('visibilitychange', onVisibilityChange);
          canvas.removeEventListener('webglcontextlost', onContextLost);
          canvas.removeEventListener('webglcontextrestored', onContextRestored);
          sphere.destroy();
          renderer.dispose();
          canvas.remove();
          fallbackHandle = initSphereFallback(container);
          return;
        }
      } else {
        lowFpsSeconds = 0;
      }

      const rect = canvas.getBoundingClientRect();
      const cw = Math.max(1, rect.width);
      const ch = Math.max(1, rect.height);
      const localPointer: PointerState = {
        ...pointer,
        ndcX: ((pointer.x - rect.left) / cw) * 2 - 1,
        ndcY: -((pointer.y - rect.top) / ch) * 2 + 1,
      };

      sphere.update(dtSeconds, localPointer, camera, scrollVelocity);
      renderer.render(scene, camera);
    },
    triggerShockwave(ndcX: number, ndcY: number): void {
      if (contextLost || device.reducedMotion) return;
      sphere.triggerShockwave(ndcX, ndcY, camera);
    },
    setIntroState(opacity: number, scale: number): void {
      sphere.setIntroState(opacity, scale);
      needsStaticRender = true;
    },
    setScrollDispersion(progress: number): void {
      sphere.setScrollDispersion(progress);
      needsStaticRender = true;
    },
    destroy(): void {
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      fallbackHandle?.destroy();
      sphere.destroy();
      renderer.dispose();
      canvas.remove();
    },
  };
}
