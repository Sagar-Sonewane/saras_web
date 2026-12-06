import type { ProcessStep } from '../../content/site';

export interface ChecklistHandle {
  setCompleted: (count: number) => void;
  destroy: () => void;
}

function createCheckIcon(): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('width', '16');
  svg.setAttribute('height', '16');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('checklist-item__icon');

  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', 'M3.5 8.5L6.5 11.5L12.5 4.5');
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '1.8');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');

  svg.append(path);
  return svg;
}

export function createChecklistDemo(
  container: HTMLElement,
  steps: readonly ProcessStep[],
  reducedMotion: boolean,
): ChecklistHandle {
  container.textContent = '';
  const items: HTMLLIElement[] = [];

  steps.forEach((step, idx) => {
    const li = document.createElement('li');
    li.className = 'checklist-item';
    if (reducedMotion) {
      li.classList.add('is-checked');
    }

    const box = document.createElement('span');
    box.className = 'checklist-item__box';
    box.setAttribute('aria-hidden', 'true');
    box.append(createCheckIcon());

    const label = document.createElement('span');
    label.className = 'checklist-item__label';
    label.textContent = step.checkLabel;

    const indexTag = document.createElement('span');
    indexTag.className = 'checklist-item__step';
    indexTag.textContent = `0${idx + 1}`;

    li.append(box, label, indexTag);
    container.append(li);
    items.push(li);
  });

  const setCompleted = (count: number): void => {
    items.forEach((li, index) => {
      li.classList.toggle('is-checked', index < count);
    });
  };

  return {
    setCompleted,
    destroy: () => {
      items.length = 0;
    },
  };
}
