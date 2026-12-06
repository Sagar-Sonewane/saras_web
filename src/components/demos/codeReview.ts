import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { SiteContent } from '../../content/site';

gsap.registerPlugin(ScrollTrigger);

export interface CodeReviewHandle {
  destroy: () => void;
}

export function initCodeReviewDemo(
  container: HTMLElement,
  data: SiteContent['academy']['codeReview'],
  reducedMotion: boolean,
): CodeReviewHandle {
  const diffHost = container.querySelector<HTMLElement>(
    '[data-mount="academy-diff"]',
  );
  const commentCard = container.querySelector<HTMLElement>(
    '[data-mount="academy-comment"]',
  );
  if (!diffHost) {
    return { destroy: () => {} };
  }

  diffHost.textContent = '';
  const addedLines: HTMLElement[] = [];

  for (const line of data.diffLines) {
    const row = document.createElement('div');
    row.className = `code-diff__line code-diff__line--${line.type}`;

    const num = document.createElement('span');
    num.className = 'code-diff__num';
    num.textContent = line.lineNo;

    const code = document.createElement('code');
    code.className = 'code-diff__code';
    code.textContent = line.code;

    row.append(num, code);
    diffHost.append(row);

    if (line.type === 'add') {
      addedLines.push(row);
    }
  }

  if (reducedMotion) {
    return { destroy: () => {} };
  }

  gsap.set(addedLines, { opacity: 0, x: -10 });
  if (commentCard) {
    gsap.set(commentCard, { opacity: 0, y: 12 });
  }

  const tl = gsap.timeline({ paused: true });
  tl.to(addedLines, {
    opacity: 1,
    x: 0,
    duration: 0.45,
    stagger: 0.12,
    ease: 'expo.out',
  });
  if (commentCard) {
    tl.to(
      commentCard,
      { opacity: 1, y: 0, duration: 0.55, ease: 'expo.out' },
      '-=0.15',
    );
  }

  const trigger = ScrollTrigger.create({
    trigger: container,
    start: 'top 80%',
    once: true,
    onEnter: () => {
      tl.play();
    },
  });

  return {
    destroy: () => {
      trigger.kill();
      tl.kill();
    },
  };
}
