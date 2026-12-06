import { isInteractiveTarget } from '../utils/dom';
import { clamp, damp } from '../utils/math';

export interface PointerState {
  readonly x: number;
  readonly y: number;
  readonly ndcX: number;
  readonly ndcY: number;
  readonly smoothX: number;
  readonly smoothY: number;
  readonly active: boolean;
  readonly isTouch: boolean;
}

export type TapCallback = (state: PointerState, event: PointerEvent) => void;

export interface PointerController {
  readonly state: PointerState;
  update: (dtSeconds: number) => void;
  onTap: (callback: TapCallback) => () => void;
  destroy: () => void;
}

export function createPointer(): PointerController {
  let targetX = window.innerWidth * 0.65;
  let targetY = window.innerHeight * 0.45;
  let targetNdcX = 0.3;
  let targetNdcY = 0.1;
  let smoothX = 0;
  let smoothY = 0;
  let active = false;
  let isTouch = false;

  let downX = 0;
  let downY = 0;
  let downTime = 0;
  let downPointerId = -1;

  const tapListeners = new Set<TapCallback>();

  const snapshot = (): PointerState => ({
    x: targetX,
    y: targetY,
    ndcX: targetNdcX,
    ndcY: targetNdcY,
    smoothX,
    smoothY,
    active,
    isTouch,
  });

  const setFromClient = (clientX: number, clientY: number): void => {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    targetX = clientX;
    targetY = clientY;
    targetNdcX = clamp((clientX / w) * 2 - 1, -1, 1);
    targetNdcY = clamp(-(clientY / h) * 2 + 1, -1, 1);
  };

  const onPointerMove = (e: PointerEvent): void => {
    isTouch = e.pointerType === 'touch';
    active = true;
    setFromClient(e.clientX, e.clientY);
  };

  const onPointerDown = (e: PointerEvent): void => {
    isTouch = e.pointerType === 'touch';
    active = true;
    setFromClient(e.clientX, e.clientY);
    downX = e.clientX;
    downY = e.clientY;
    downTime = performance.now();
    downPointerId = e.pointerId;
  };

  const onPointerUp = (e: PointerEvent): void => {
    if (e.pointerId === downPointerId) {
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      const elapsed = performance.now() - downTime;
      if (moved < 10 && elapsed < 400 && !isInteractiveTarget(e.target)) {
        const current = snapshot();
        tapListeners.forEach((cb) => cb(current, e));
      }
      downPointerId = -1;
    }

    if (e.pointerType === 'touch') {
      active = false;
    }
  };

  const onPointerCancel = (e: PointerEvent): void => {
    if (e.pointerType === 'touch') {
      active = false;
    }
    downPointerId = -1;
  };

  const onMouseLeave = (): void => {
    active = false;
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });
  window.addEventListener('pointercancel', onPointerCancel, { passive: true });
  document.documentElement.addEventListener('mouseleave', onMouseLeave, {
    passive: true,
  });

  return {
    get state(): PointerState {
      return snapshot();
    },
    update(dtSeconds: number): void {
      const targetSmoothX = active ? targetNdcX : 0;
      const targetSmoothY = active ? targetNdcY : 0;
      smoothX = damp(smoothX, targetSmoothX, 8, dtSeconds);
      smoothY = damp(smoothY, targetSmoothY, 8, dtSeconds);
    },
    onTap(callback: TapCallback): () => void {
      tapListeners.add(callback);
      return () => {
        tapListeners.delete(callback);
      };
    },
    destroy(): void {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      document.documentElement.removeEventListener('mouseleave', onMouseLeave);
      tapListeners.clear();
    },
  };
}
