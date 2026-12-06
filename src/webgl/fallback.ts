import { clamp } from '../utils/math';

export interface FallbackHandle {
  destroy: () => void;
}

/**
 * Static 2D dotted Fibonacci sphere used for reduced motion, low-spec devices,
 * data-saver, FPS fallback, or when WebGL is unavailable/lost.
 */
export function initSphereFallback(container: HTMLElement): FallbackHandle {
  const canvas = document.createElement('canvas');
  canvas.className = 'hero-canvas__surface';
  canvas.setAttribute('aria-hidden', 'true');
  container.textContent = '';
  container.append(canvas);

  const ctx = canvas.getContext('2d');

  const draw = (): void => {
    if (!ctx) return;
    const rect = container.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    const isMobile = window.innerWidth <= 860;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const radius = isMobile
      ? clamp(Math.min(width * 0.36, height * 0.42), 95, 175)
      : clamp(Math.min(height * 0.3, width * 0.22), 140, 290);
    const cx = isMobile ? width * 0.5 : width * 0.69;
    const cy = isMobile ? height * 0.5 : height * 0.53;

    const count = isMobile ? 900 : 1400;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < count; i += 1) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;

      if (z < -0.2) continue;

      const edgeFade = isMobile ? 1 : clamp((x + 0.9) / 0.7, 0, 1);
      if (edgeFade <= 0.02) continue;

      const px = cx + x * radius;
      const py = cy - y * radius;
      const depth = (z + 1) * 0.5;
      const dotSize = 0.75 + depth * 1.1;
      const alpha = (0.12 + depth * 0.42) * edgeFade;

      if (z > 0.55) {
        ctx.fillStyle = `rgba(216, 162, 74, ${(alpha * 0.85).toFixed(2)})`;
      } else {
        ctx.fillStyle = `rgba(244, 238, 228, ${alpha.toFixed(2)})`;
      }

      ctx.beginPath();
      ctx.arc(px, py, dotSize, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  draw();

  const ro = new ResizeObserver(() => {
    draw();
  });
  ro.observe(container);

  return {
    destroy: () => {
      ro.disconnect();
      canvas.remove();
    },
  };
}
