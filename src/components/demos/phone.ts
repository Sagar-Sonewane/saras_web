import gsap from 'gsap';
import type { ServicesDemoContent } from '../../content/site';
import type { DemoInstance } from './typingBrowser';

export function createPhoneDemo(
  data: ServicesDemoContent['phone'],
  badge: string,
  reducedMotion: boolean,
): DemoInstance {
  const root = document.createElement('div');
  root.className = 'demo-frame demo-phone';

  const bar = document.createElement('div');
  bar.className = 'demo-frame__bar';
  const dots = document.createElement('span');
  dots.className = 'demo-frame__dots';
  dots.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 3; i += 1) {
    dots.append(document.createElement('span'));
  }
  const timeEl = document.createElement('span');
  timeEl.className = 'demo-phone__time';
  timeEl.textContent = data.time;
  const tag = document.createElement('span');
  tag.className = 'demo-frame__badge';
  tag.textContent = badge;
  bar.append(dots, timeEl, tag);

  const screen = document.createElement('div');
  screen.className = 'demo-phone__screen';

  const top = document.createElement('div');
  top.className = 'demo-phone__top';
  const title = document.createElement('strong');
  title.textContent = data.title;
  const status = document.createElement('span');
  status.className = 'demo-phone__status';
  const pulseDot = document.createElement('span');
  pulseDot.className = 'demo-mint-dot';
  pulseDot.setAttribute('aria-hidden', 'true');
  status.append(pulseDot, document.createTextNode(data.status));
  top.append(title, status);

  const cardsWrap = document.createElement('div');
  cardsWrap.className = 'demo-phone__cards';
  const cardEls: HTMLElement[] = [];

  for (const card of data.cards) {
    const cardEl = document.createElement('div');
    cardEl.className = 'demo-phone__card';
    const label = document.createElement('span');
    label.textContent = card.label;
    const meta = document.createElement('span');
    meta.className = 'demo-phone__meta';
    meta.textContent = card.meta;
    cardEl.append(label, meta);
    cardsWrap.append(cardEl);
    cardEls.push(cardEl);
  }

  screen.append(top, cardsWrap);
  root.append(bar, screen);

  let tl: gsap.core.Timeline | null = null;

  const play = (): void => {
    tl?.kill();
    if (reducedMotion) {
      gsap.set(cardEls, { clearProps: 'opacity,transform' });
      return;
    }

    gsap.set(cardEls, { opacity: 0, y: 12 });
    tl = gsap.timeline();
    tl.to(cardEls, {
      opacity: 1,
      y: 0,
      duration: 0.45,
      stagger: 0.14,
      ease: 'expo.out',
    });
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
