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

  if (
    reducedMotion ||
    container.getBoundingClientRect().top <= window.innerHeight * 0.94
  ) {
    return { destroy: () => {} };
  }

  gsap.set(addedLines, { opacity: 0, x: -8 });
  if (commentCard) {
    gsap.set(commentCard, { opacity: 0, y: 10 });
  }

  const tl = gsap.timeline({ paused: true });
  tl.to(addedLines, {
    opacity: 1,
    x: 0,
    duration: 0.65,
    stagger: 0.12,
    ease: 'power3.out',
    clearProps: 'opacity,transform',
  });
  if (commentCard) {
    tl.to(
      commentCard,
      {
        opacity: 1,
        y: 0,
        duration: 0.75,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
      },
      '-=0.25',
    );
  }

  let played = false;
  const play = (): void => {
    if (played) return;
    played = true;
    tl.play();
  };

  const trigger = ScrollTrigger.create({
    trigger: container,
    start: 'top 90%',
    once: true,
    onEnter: play,
    onEnterBack: play,
  });

  return {
    destroy: () => {
      trigger.kill();
      tl.kill();
    },
  };
}
