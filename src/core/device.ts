export interface DeviceInfo {
  readonly reducedMotion: boolean;
  readonly coarsePointer: boolean;
  readonly hoverCapable: boolean;
  readonly webgl: boolean;
  readonly isMobile: boolean;
  readonly particleCount: number;
  readonly pixelRatio: number;
}

interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number;
}

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { powerPreference: 'high-performance' }) ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');

    if (!gl) return false;

    if ('getExtension' in gl) {
      const loseExt = gl.getExtension('WEBGL_lose_context');
      loseExt?.loseContext();
    }
    return true;
  } catch {
    return false;
  }
}

function computeParticleCount(width: number): number {
  const nav = navigator as NavigatorWithMemory;
  const memory = nav.deviceMemory ?? 8;
  const cores = navigator.hardwareConcurrency ?? 8;
  const lowEnd = memory <= 2 || cores <= 2;

  if (width < 768 || lowEnd) {
    return 6000;
  }
  if (width < 1100 || memory <= 4 || cores <= 4) {
    return 10000;
  }
  return 16000;
}

export function detectDevice(): DeviceInfo {
  const width = window.innerWidth;
  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const hoverCapable = window.matchMedia(
    '(hover: hover) and (pointer: fine)',
  ).matches;
  const isMobile = width < 768;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

  return {
    reducedMotion,
    coarsePointer,
    hoverCapable,
    webgl: detectWebGL(),
    isMobile,
    particleCount: computeParticleCount(width),
    pixelRatio,
  };
}
