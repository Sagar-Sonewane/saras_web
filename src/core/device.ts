export interface DeviceInfo {
  readonly reducedMotion: boolean;
  readonly coarsePointer: boolean;
  readonly hoverCapable: boolean;
  readonly webgl: boolean;
  readonly isMobile: boolean;
  readonly saveData: boolean;
  readonly useStaticFallback: boolean;
  readonly particleCount: number;
  readonly pixelRatio: number;
}

interface NavigatorWithHints extends Navigator {
  deviceMemory?: number;
  connection?: {
    saveData?: boolean;
  };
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
  if (width <= 860) {
    return 5000;
  }
  if (width < 1100) {
    return 10000;
  }
  return 16000;
}

export function detectDevice(): DeviceInfo {
  const width = window.innerWidth;
  const nav = navigator as NavigatorWithHints;

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const hoverCapable = window.matchMedia(
    '(hover: hover) and (pointer: fine)',
  ).matches;
  const isMobile = width <= 860;
  const webgl = detectWebGL();
  const saveData = Boolean(nav.connection?.saveData);

  const lowMemory =
    typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4;
  const lowCores =
    typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4;

  const useStaticFallback =
    reducedMotion || !webgl || lowMemory || lowCores || saveData;

  const pixelRatio = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

  return {
    reducedMotion,
    coarsePointer,
    hoverCapable,
    webgl,
    isMobile,
    saveData,
    useStaticFallback,
    particleCount: computeParticleCount(width),
    pixelRatio,
  };
}
