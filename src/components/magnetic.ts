import gsap from 'gsap';
import { qsa } from '../utils/dom';

let mm: gsap.MatchMedia | null = null;

export function init(): void {
  destroy();

  const targets = qsa<HTMLElement>('[data-magnetic]');
  if (targets.length === 0) return;

  mm = gsap.matchMedia();
  mm.add(
    '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    () => {
      const cleanups: Array<() => void> = [];

      targets.forEach((el) => {
        const strength = 0.28;
        const xTo = gsap.quickTo(el, 'x', {
          duration: 0.3,
          ease: 'power3.out',
        });
        const yTo = gsap.quickTo(el, 'y', {
          duration: 0.3,
          ease: 'power3.out',
        });

        const onMove = (e: PointerEvent): void => {
          const rect = el.getBoundingClientRect();
          const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
          const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
          xTo(dx);
          yTo(dy);
        };

        const onLeave = (): void => {
          gsap.to(el, {
            x: 0,
            y: 0,
            duration: 0.7,
            ease: 'elastic.out(1, 0.4)',
            overwrite: true,
          });
        };

        el.addEventListener('pointermove', onMove, { passive: true });
        el.addEventListener('pointerleave', onLeave, { passive: true });

        cleanups.push(() => {
          el.removeEventListener('pointermove', onMove);
          el.removeEventListener('pointerleave', onLeave);
          gsap.set(el, { clearProps: 'x,y' });
        });
      });

      return () => {
        cleanups.forEach((fn) => fn());
      };
    },
  );
}

export function destroy(): void {
  mm?.revert();
  mm = null;
}
