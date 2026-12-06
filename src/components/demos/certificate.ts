import gsap from 'gsap';
import type { DeviceInfo } from '../../core/device';

export interface CertificateHandle {
  destroy: () => void;
}

const QR_MATRIX: readonly string[] = [
  '111111101010101111111',
  '100000100101001000001',
  '101110101110101011101',
  '101110100011001011101',
  '101110101001101011101',
  '100000101100101000001',
  '111111101010101111111',
  '000000001101000000000',
  '101101110010110101101',
  '010010001101001010010',
  '111011101010111011101',
  '001100010101000100110',
  '110110111011011101001',
  '000000001010100101100',
  '111111101100101010011',
  '100000100111001101010',
  '101110101010100011101',
  '101110101101011000110',
  '101110100010101011011',
  '100000101011001100100',
  '111111101100110010111',
];

function buildQrSvg(): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const size = QR_MATRIX.length;
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
  svg.setAttribute('width', '76');
  svg.setAttribute('height', '76');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('cert-card__qr-svg');

  QR_MATRIX.forEach((row, y) => {
    for (let x = 0; x < row.length; x += 1) {
      if (row[x] === '1') {
        const rect = document.createElementNS(ns, 'rect');
        rect.setAttribute('x', String(x));
        rect.setAttribute('y', String(y));
        rect.setAttribute('width', '1');
        rect.setAttribute('height', '1');
        svg.append(rect);
      }
    }
  });

  return svg;
}

export function initCertificateCard(
  card: HTMLElement,
  device: DeviceInfo,
): CertificateHandle {
  const qrMount = card.querySelector<HTMLElement>('[data-mount="academy-qr"]');
  if (qrMount) {
    qrMount.textContent = '';
    qrMount.append(buildQrSvg());
  }

  if (device.reducedMotion || !device.hoverCapable) {
    return { destroy: () => {} };
  }

  const mm = gsap.matchMedia();
  mm.add(
    '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    () => {
      gsap.set(card, {
        transformPerspective: 900,
        transformStyle: 'preserve-3d',
      });

      const rotXTo = gsap.quickTo(card, 'rotateX', {
        duration: 0.35,
        ease: 'power3.out',
      });
      const rotYTo = gsap.quickTo(card, 'rotateY', {
        duration: 0.35,
        ease: 'power3.out',
      });

      const onMove = (e: PointerEvent): void => {
        const rect = card.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
        const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
        rotYTo(nx * 10);
        rotXTo(-ny * 8);
      };

      const onLeave = (): void => {
        rotXTo(0);
        rotYTo(0);
      };

      card.addEventListener('pointermove', onMove, { passive: true });
      card.addEventListener('pointerleave', onLeave, { passive: true });

      return () => {
        card.removeEventListener('pointermove', onMove);
        card.removeEventListener('pointerleave', onLeave);
        gsap.set(card, {
          clearProps: 'transform,transformPerspective,transformStyle',
        });
      };
    },
  );

  return {
    destroy: () => {
      mm.revert();
    },
  };
}
