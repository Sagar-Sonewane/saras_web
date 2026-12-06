import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export type FrameCallback = (time: number, delta: number) => void;

export interface MotionOptions {
  reducedMotion?: boolean;
  onFrame?: FrameCallback;
}

export interface MotionHandle {
  lenis: Lenis | null;
  destroy: () => void;
}

let activeMotion: MotionHandle | null = null;

/**
 * Initialise smooth scrolling (Lenis) and ScrollTrigger on a single gsap.ticker loop.
 * Smooth scrolling is disabled when prefers-reduced-motion is enabled.
 */
export function initMotion(options: MotionOptions = {}): MotionHandle {
  activeMotion?.destroy();

  const reducedMotion =
    options.reducedMotion ??
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const lenis = reducedMotion
    ? null
    : new Lenis({
        lerp: 0.09,
        autoRaf: false,
        anchors: true,
      });

  const handleScroll = (): void => {
    ScrollTrigger.update();
  };

  lenis?.on('scroll', handleScroll);

  const tick = (time: number, deltaTime: number): void => {
    lenis?.raf(time * 1000);
    options.onFrame?.(time, deltaTime);
  };

  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  const handle: MotionHandle = {
    lenis,
    destroy: () => {
      gsap.ticker.remove(tick);
      lenis?.off('scroll', handleScroll);
      lenis?.destroy();
      if (activeMotion === handle) {
        activeMotion = null;
      }
    },
  };

  activeMotion = handle;
  return handle;
}

export function init(options: MotionOptions = {}): MotionHandle {
  return initMotion(options);
}

export function destroy(): void {
  activeMotion?.destroy();
}
