import gsap from 'gsap';
import type { ServicesDemoContent } from '../../content/site';

export interface DemoInstance {
  readonly element: HTMLElement;
  play: () => void;
  destroy: () => void;
}

function createWindowDots(): HTMLElement {
  const dots = document.createElement('span');
  dots.className = 'demo-frame__dots';
  dots.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 3; i += 1) {
    dots.append(document.createElement('span'));
  }
  return dots;
}

export function createTypingBrowserDemo(
  data: ServicesDemoContent['browser'],
  badge: string,
  reducedMotion: boolean,
): DemoInstance {
  const root = document.createElement('div');
  root.className = 'demo-frame demo-browser';

  const header = document.createElement('div');
  header.className = 'demo-frame__bar';
  const urlBar = document.createElement('span');
  urlBar.className = 'demo-browser__url';
  urlBar.textContent = data.url;
  const tag = document.createElement('span');
  tag.className = 'demo-frame__badge';
  tag.textContent = badge;
  header.append(createWindowDots(), urlBar, tag);

  const body = document.createElement('div');
  body.className = 'demo-browser__body';

  const headline = document.createElement('p');
  headline.className = 'demo-browser__headline';
  headline.textContent = data.headline;

  const list = document.createElement('ul');
  list.className = 'demo-browser__lines';
  const lineEls: HTMLElement[] = [];
  for (const lineText of data.lines) {
    const li = document.createElement('li');
    li.textContent = lineText;
    list.append(li);
    lineEls.push(li);
  }

  const cta = document.createElement('span');
  cta.className = 'demo-browser__cta';
  cta.textContent = data.cta;

  body.append(headline, list, cta);
  root.append(header, body);

  let tl: gsap.core.Timeline | null = null;
  const fullHeadline = data.headline;

  const play = (): void => {
    tl?.kill();
    if (reducedMotion) {
      headline.textContent = fullHeadline;
      gsap.set([...lineEls, cta], { clearProps: 'opacity,transform' });
      return;
    }

    const proxy = { count: 0 };
    headline.textContent = '';
    gsap.set([...lineEls, cta], { opacity: 0, y: 8 });

    tl = gsap.timeline();
    tl.to(proxy, {
      count: fullHeadline.length,
      duration: 0.75,
      ease: 'none',
      onUpdate: () => {
        headline.textContent = fullHeadline.slice(0, Math.round(proxy.count));
      },
    })
      .to(
        lineEls,
        {
          opacity: 1,
          y: 0,
          duration: 0.35,
          stagger: 0.08,
          ease: 'expo.out',
        },
        '-=0.15',
      )
      .to(cta, { opacity: 1, y: 0, duration: 0.35, ease: 'expo.out' }, '-=0.1');
  };

  return {
    element: root,
    play,
    destroy: () => {
      tl?.kill();
      tl = null;
    },
  };
}
