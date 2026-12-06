export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function lerp(start: number, end: number, alpha: number): number {
  return start + (end - start) * alpha;
}

/** Frame-rate independent exponential damping. */
export function damp(
  current: number,
  target: number,
  lambda: number,
  dtSeconds: number,
): number {
  return lerp(current, target, 1 - Math.exp(-lambda * dtSeconds));
}
