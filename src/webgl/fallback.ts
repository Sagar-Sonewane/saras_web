import { clamp } from '../utils/math';

export interface FallbackHandle {
  destroy: () => void;
}

/**
 * Static 2D dotted Fibonacci sphere used when WebGL is unavailable or context is lost.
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
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const isMobile = width < 860;
    const radius = isMobile
      ? clamp(Math.min(width * 0.38, height * 0.27), 110, 210)
      : clamp(height * 0.34, 180, 340);
    const cx = isMobile ? width * 0.55 : width * 0.64;
    const cy = isMobile ? height * 0.34 : height * 0.46;

    const count = 1400;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < count; i += 1) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;

      if (z < -0.25) continue;

      const px = cx + x * radius;
      const py = cy - y * radius;
      const depth = (z + 1) * 0.5;
      const dotSize = 0.8 + depth * 1.4;
      const alpha = 0.14 + depth * 0.58;

      if (x > 0.25 && y > -0.2) {
        ctx.fillStyle = `rgba(255, 75, 43, ${alpha.toFixed(2)})`;
      } else if (z > 0.55) {
        ctx.fillStyle = `rgba(255, 197, 61, ${(alpha * 0.85).toFixed(2)})`;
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
